import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { SITE } from '@/data/siteData';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageSquare, Send, RotateCcw, Loader2,
  Mic, MicOff, CheckCircle, Phone, PhoneOff,
  ChevronDown, X,
} from 'lucide-react';

// WhatsApp icon (SVG — not in lucide)
const WhatsAppIcon = ({ size = 12 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
);
import { GoogleGenAI, Modality, type Session } from '@google/genai';
import type { LiveServerMessage } from '@google/genai';
import {
  createTradeDeskAgent, extractRFQ, getGenAIClient,
  SYSTEM_PROMPT, VOICE_MODEL,
  type TradeDeskAgent,
} from '@/services/tradeDeskAgent';
import { saveLeadToFirestore } from '@/services/leadsService';
import { trackEvent, EVENTS } from '@/lib/analytics';
import { readSession, writeSession, clearSession } from '@/lib/sessionStorageUtils';
import AudioVisualizer from '@/components/AudioVisualizer';
import { createPcmBlob, base64ToFloat32Array } from '@/utils/audioUtils';

// ─── Types ─────────────────────────────────────────────────────────────────────
interface ChatMessage {
  id: string;
  role: 'user' | 'agent';
  text: string;
}
type RfqStatus = 'idle' | 'extracting' | 'sending' | 'sent' | 'error';
type Mode = 'chat' | 'voice';

// Gemini Live part shape — the SDK doesn't export this with the `thought` field.
interface GeminiPart {
  text?: string;
  inlineData?: { data: string; mimeType?: string };
  thought?: boolean;
}

// ─── Web Speech API shim ───────────────────────────────────────────────────────
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
}
type SpeechRecognitionCtor = new () => {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  onresult: ((e: SpeechRecognitionEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
};
type WindowWithSpeech = Window & {
  SpeechRecognition?: SpeechRecognitionCtor;
  webkitSpeechRecognition?: SpeechRecognitionCtor;
};
function getSpeechRecognition(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as WindowWithSpeech;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}


// ─── Constants ────────────────────────────────────────────────────────────────
const MESSAGES_STORAGE_KEY = 'tradedesk_messages_widget';

// ─── Main Widget ──────────────────────────────────────────────────────────────
export default function TradeDeskWidget({ defaultOpen = false }: { defaultOpen?: boolean }) {
  const { t } = useTranslation();
  const msgIdRef = useRef(0);
  const msgId = useCallback(() => `msg_${++msgIdRef.current}`, []);
  const [open, setOpen] = useState(defaultOpen);
  const [mode, setMode] = useState<Mode>('chat');

  // ── Agent (isolated factory — no shared module-level state) ──────────────────
  // useMemo with [] ensures exactly one agent per widget mount. The agent
  // persists its API chatHistory to sessionStorage automatically.
  const agent = useMemo<TradeDeskAgent>(() => createTradeDeskAgent('widget'), []);

  // ── Chat state ───────────────────────────────────────────────────────────────
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sessionRestored, setSessionRestored] = useState(false);
  const [input, setInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const lastUserMessageRef = useRef<string>('');
  const [listening, setListening] = useState(false);
  const [waStatus, setWaStatus] = useState<RfqStatus>('idle');
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<InstanceType<SpeechRecognitionCtor> | null>(null);
  const hasSpeech = !!getSpeechRecognition();
  const showRfqButton = useMemo(
    () => messages.filter((m) => m.role === 'agent').length >= 3,
    [messages]
  );

  // ── Voice transcript (built from Live API text turns if available) ───────────
  const voiceMessagesRef = useRef<{ role: 'user' | 'agent'; text: string }[]>([]);

  // ── Voice state ──────────────────────────────────────────────────────────────
  const [voiceConnected, setVoiceConnected] = useState(false);
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [isUserSpeaking, setIsUserSpeaking] = useState(false);
  const [voiceLogs, setVoiceLogs] = useState<string[]>([]);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [voiceConnecting, setVoiceConnecting] = useState(false);
  const voiceRecognitionRef = useRef<InstanceType<SpeechRecognitionCtor> | null>(null);

  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const outputAudioCtxRef = useRef<AudioContext | null>(null);
  const inputSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const sessionRef = useRef<Promise<Session> | null>(null);
  const genAIRef = useRef<GoogleGenAI | null>(null);

  // ── Session rehydration on mount ──────────────────────────────────────────────
  // Restore UI messages from the previous tab session. The agent already
  // rehydrated its API history (chatHistory) inside createTradeDeskAgent().
  useEffect(() => {
    const saved = readSession<ChatMessage[]>(MESSAGES_STORAGE_KEY, []);
    if (saved.length > 1) {
      // length > 1 means there's more than just the greeting — a real session
      setMessages(saved);
      setSessionRestored(true);
    }
  }, []);

  // Debounced persist — avoids a synchronous sessionStorage write on every message.
  // Flushed immediately on tab-hide so a quick navigation doesn't lose the last message.
  useEffect(() => {
    if (messages.length <= 1) return;
    const id = setTimeout(() => writeSession(MESSAGES_STORAGE_KEY, messages), 800);
    const flush = () => { clearTimeout(id); writeSession(MESSAGES_STORAGE_KEY, messages); };
    document.addEventListener('visibilitychange', flush, { once: true });
    return () => {
      clearTimeout(id);
      document.removeEventListener('visibilitychange', flush);
    };
  }, [messages]);

  // ── Chat effects ─────────────────────────────────────────────────────────────
  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([{ id: msgId(), role: 'agent', text: t('chat.greeting') }]);
    }
  }, [open, messages.length, t]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, chatLoading]);

  useEffect(() => {
    if (open && mode === 'chat') {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [open, mode]);

  useEffect(() => {
    return () => { recognitionRef.current?.stop(); };
  }, []);

  // ── Voice helpers ─────────────────────────────────────────────────────────────
  const addVoiceLog = useCallback((msg: string) => {
    setVoiceLogs((prev) => [...prev.slice(-6), msg]);
  }, []);

  const playAudioChunk = useCallback(async (base64Audio: string) => {
    if (!outputAudioCtxRef.current) return;
    try {
      setIsAiSpeaking(true);
      const float32Data = base64ToFloat32Array(base64Audio);
      const ctx = outputAudioCtxRef.current;
      const buffer = ctx.createBuffer(1, float32Data.length, 24000);
      buffer.getChannelData(0).set(float32Data);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);

      const now = ctx.currentTime;
      if (nextStartTimeRef.current < now) nextStartTimeRef.current = now;
      source.start(nextStartTimeRef.current);
      nextStartTimeRef.current += buffer.duration;

      activeSourcesRef.current.add(source);
      source.onended = () => {
        activeSourcesRef.current.delete(source);
        if (activeSourcesRef.current.size === 0) {
          setTimeout(() => setIsAiSpeaking(false), 200);
        }
      };
    } catch (err) {
      addVoiceLog(`Playback error: ${err}`);
    }
  }, [addVoiceLog]);

  const disconnectVoice = useCallback(() => {
    setVoiceConnected(false);
    setIsAiSpeaking(false);
    setIsUserSpeaking(false);

    // Stop Web Speech transcript
    try { voiceRecognitionRef.current?.stop(); } catch (_) {}
    voiceRecognitionRef.current = null;

    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    inputSourceRef.current?.disconnect();
    inputSourceRef.current = null;
    processorRef.current?.disconnect();
    processorRef.current = null;

    if (inputAudioCtxRef.current?.state !== 'closed') inputAudioCtxRef.current?.close();
    if (outputAudioCtxRef.current?.state !== 'closed') outputAudioCtxRef.current?.close();

    activeSourcesRef.current.forEach((s) => s.stop());
    activeSourcesRef.current.clear();
    nextStartTimeRef.current = 0;
    sessionRef.current = null;
    addVoiceLog('Call ended. Saving lead…');

    // Auto-save voice lead to Firestore
    const voiceMsgs = voiceMessagesRef.current;
    if (voiceMsgs.length > 0) {
      saveLeadToFirestore(voiceMsgs, 'voice')
        .then((id) => {
          if (id) addVoiceLog(`Lead saved ✓ (${id.slice(0, 6)}…)`);
        })
        .catch(() => addVoiceLog('Lead save failed.'));
      voiceMessagesRef.current = [];
    }
  }, [addVoiceLog]);

  const connectVoice = async () => {
    setVoiceError(null);
    setVoiceConnecting(true);
    setVoiceLogs([]);

    try {
      addVoiceLog('Initialising audio…');
      const AudioCtx = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) {
        addVoiceLog('AudioContext not supported in this browser');
        setVoiceError('Voice is not supported in this browser. Please use Chrome or Edge.');
        setVoiceConnecting(false);
        return;
      }
      inputAudioCtxRef.current = new AudioCtx({ sampleRate: 16000 });
      outputAudioCtxRef.current = new AudioCtx({ sampleRate: 24000 });

      addVoiceLog('Requesting microphone…');
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          sampleRate: 16000,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      streamRef.current = stream;

      addVoiceLog('Obtaining API credentials…');
      genAIRef.current = await getGenAIClient();
      addVoiceLog('Connecting to Gemini Live…');

      // ── Start Web Speech API for user transcript capture ─────────────
      const SR = getSpeechRecognition();
      if (SR) {
        const rec = new SR();
        rec.continuous = true;
        rec.interimResults = false;
        rec.lang = 'en-US';
        rec.onresult = (e: SpeechRecognitionEvent) => {
          const text = Array.from(e.results)
            .slice(-1)
            .map((r) => r[0].transcript)
            .join(' ')
            .trim();
          if (text) {
            voiceMessagesRef.current.push({ role: 'user', text });
            addVoiceLog(`You: ${text.slice(0, 60)}${text.length > 60 ? '…' : ''}`);
          }
        };
        rec.onerror = () => {};
        rec.onend = () => {
          // Restart if still connected
          if (voiceRecognitionRef.current) {
            try { voiceRecognitionRef.current.start(); } catch (_) {}
          }
        };
        voiceRecognitionRef.current = rec;
        try { rec.start(); } catch (_) {}
      }

      if (!genAIRef.current) throw new Error('Gemini client not initialised');
      const sessionPromise = genAIRef.current.live.connect({
        model: VOICE_MODEL,
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
          },
          systemInstruction: SYSTEM_PROMPT,
        },
        callbacks: {
          onopen: () => {
            addVoiceLog('Connected — speak now.');
            setVoiceConnected(true);
            setVoiceConnecting(false);

            // Guard: both refs must be set before onopen fires.
            // connectVoice() initialises them before calling live.connect(), so
            // this should never trip — but we check rather than use ! assertions.
            const ctx = inputAudioCtxRef.current;
            const micStream = streamRef.current;
            if (!ctx || !micStream) {
              addVoiceLog('Audio context not ready — please retry.');
              disconnectVoice();
              return;
            }

            inputSourceRef.current = ctx.createMediaStreamSource(micStream);
            processorRef.current = ctx.createScriptProcessor(4096, 1, 1);

            // Chrome requires ScriptProcessorNode to be connected to an output
            // or onaudioprocess will never fire. Use a silent gain to avoid echo.
            const silentGain = ctx.createGain();
            silentGain.gain.value = 0;
            processorRef.current.connect(silentGain);
            silentGain.connect(ctx.destination);

            processorRef.current.onaudioprocess = (e) => {
              const data = e.inputBuffer.getChannelData(0);
              let sum = 0;
              for (let i = 0; i < data.length; i++) sum += data[i] * data[i];
              setIsUserSpeaking(Math.sqrt(sum / data.length) > 0.02);

              // Skip if already disconnected — sessionRef is nulled in disconnectVoice().
              if (!sessionRef.current) return;
              const blob = createPcmBlob(data);
              sessionPromise.then((session) => {
                // Double-check after the async gap: session may have been closed.
                if (!sessionRef.current) return;
                session.sendRealtimeInput({ media: blob });
              }).catch(() => { /* session closed — ignore */ });
            };

            inputSourceRef.current.connect(processorRef.current);
          },
          onmessage: (message: LiveServerMessage) => {
            // ── Play audio chunks ──────────────────────────────────────────
            const parts = message.serverContent?.modelTurn?.parts ?? [];
            for (const part of parts) {
              if (part.inlineData?.data) playAudioChunk(part.inlineData.data);
              // Capture non-thought text as agent transcript.
              // Cast to GeminiPart to safely access the undocumented `thought` field.
              if (part.text && !(part as GeminiPart).thought) {
                voiceMessagesRef.current.push({ role: 'agent', text: part.text });
              }
            }
          },
          onclose: () => {
            addVoiceLog('Session closed.');
            disconnectVoice();
          },
          onerror: (err: any) => {
            addVoiceLog(`Error: ${err}`);
            setVoiceError(String(err));
            disconnectVoice();
          },
        },
      });

      sessionRef.current = sessionPromise;
    } catch (err: any) {
      const msg = err.message ?? 'Connection failed';
      setVoiceError(msg);
      addVoiceLog(`Failed: ${msg}`);
      setVoiceConnecting(false);
      disconnectVoice();
    }
  };

  // ── Chat handlers ─────────────────────────────────────────────────────────────
  async function handleSend(overrideText?: string) {
    const text = overrideText ?? input.trim();
    if (!text || chatLoading) return;
    if (!overrideText) setInput('');
    setChatError(null);
    lastUserMessageRef.current = text;
    setMessages((prev) => [...prev, { id: msgId(), role: 'user', text }]);
    trackEvent(EVENTS.AI_CHAT_INTERACTION, { trigger: 'user_message' });
    setChatLoading(true);
    try {
      const reply = await agent.sendMessage(text);
      setMessages((prev) => [...prev, { id: msgId(), role: 'agent', text: reply }]);
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setChatLoading(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  }

  function handleReset() {
    stopListening();
    agent.resetChat();
    clearSession(MESSAGES_STORAGE_KEY);
    setMessages([{ id: msgId(), role: 'agent', text: t('chat.greeting') }]);
    setChatError(null);
    setSessionRestored(false);
  }

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    setListening(false);
  }, []);

  function toggleMic() {
    if (listening) { stopListening(); return; }
    const SR = getSpeechRecognition();
    if (!SR) return;
    const rec = new SR();
    rec.continuous = false;
    rec.interimResults = false;
    rec.lang = 'en-US';
    rec.onresult = (e: SpeechRecognitionEvent) => {
      const t = Array.from(e.results).map((r) => r[0].transcript).join(' ').trim();
      if (t) setInput((prev) => (prev ? `${prev} ${t}` : t));
    };
    rec.onerror = () => stopListening();
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    rec.start();
    setListening(true);
  }

// ── WhatsApp RFQ ──────────────────────────────────────────────────────────────
  async function handleWhatsAppRFQ() {
    if (waStatus !== 'idle') return;
    setWaStatus('extracting');
    setChatError(null);
    try {
      const rfq = await extractRFQ(messages);
      setWaStatus('sending');

      const lines: string[] = ['*Trilogy Trading — RFQ Enquiry*', ''];
      const field = (label: string, val: string | null) => val && lines.push(`*${label}:* ${val}`);
      field('Name', rfq.full_name);
      field('Company', rfq.company_name);
      field('Country', rfq.country);
      field('Phone / WhatsApp', rfq.phone_whatsapp);
      field('Email', rfq.email);
      field('Buy / Sell', rfq.buy_or_sell);
      field('Product', rfq.product);
      field('Specs', rfq.specs);
      field('Quantity', rfq.quantity);
      field('Incoterms', rfq.incoterms);
      field('Origin', rfq.origin);
      field('Destination', rfq.destination);
      field('Timeline', rfq.timeline);
      field('Payment Notes', rfq.payment_notes);
      if (rfq.intent_summary) { lines.push(''); lines.push(`_${rfq.intent_summary}_`); }

      const phone = SITE.phone.replace(/\D/g, '');
      const text = encodeURIComponent(lines.join('\n'));
      window.open(`https://wa.me/${phone}?text=${text}`, '_blank');

      setWaStatus('sent');
      setMessages((prev) => [
        ...prev,
        { id: msgId(), role: 'agent', text: t('chat.wa_rfq_opened') },
      ]);
    } catch {
      setChatError('Could not prepare WhatsApp message. Please try again.');
      setWaStatus('error');
      setTimeout(() => setWaStatus('idle'), 3000);
    }
  }

  // ── Auto-save chat lead then close ───────────────────────────────────────────
  function handleClose() {
    if (voiceConnected) disconnectVoice();
    // Save chat lead when closing if there are real user messages
    const userMsgs = messages.filter((m) => m.role === 'user');
    if (userMsgs.length >= 1) {
      saveLeadToFirestore(messages, 'chat')
        .then((id) => {
          if (id) console.log('%c[Trilogy] Chat lead saved ✓', 'color:#c9a84c;font-weight:bold', id);
        })
        .catch((err) => console.error('[Trilogy] Chat lead save error', err));
    }
    setOpen(false);
  }

  // ─── Render ──────────────────────────────────────────────────────────────────
  return (
    <>
      {/* ── Floating toggle button ── */}
      <motion.button
        onClick={() => (open ? handleClose() : setOpen(true))}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.93 }}
        className="fixed bottom-24 end-5 z-50 flex items-center gap-2.5 px-5 py-3.5 rounded-2xl shadow-xl transition-shadow"
        style={{
          background: open
            ? 'rgba(13,21,32,0.95)'
            : 'linear-gradient(135deg,#c9a84c,#a67c32)',
          border: open ? '1px solid rgba(201,168,76,0.3)' : 'none',
          boxShadow: open
            ? '0 8px 32px rgba(0,0,0,0.4)'
            : '0 8px 32px rgba(201,168,76,0.35)',
        }}
        aria-label={t('chat.open_button')}
      >
        <motion.div
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.25 }}
          className={open ? 'text-[#c9a84c]' : 'text-black'}
        >
          {open ? <ChevronDown size={17} /> : <MessageSquare size={17} />}
        </motion.div>
        <span
          className={`text-sm font-bold tracking-wide ${open ? 'text-white/70' : 'text-black'}`}
        >
          {open ? t('chat.close_button') : t('chat.open_button')}
        </span>
        {!open && voiceConnected && (
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
        )}
      </motion.button>

      {/* ── Panel ── */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="trade-desk-panel"
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-24 end-5 z-50 w-[350px] sm:w-[400px] flex flex-col rounded-3xl overflow-hidden"
            style={{
              maxHeight: '78vh',
              background: 'linear-gradient(160deg,#0d1520 0%,#0a1018 100%)',
              border: '1px solid rgba(201,168,76,0.12)',
              boxShadow: '0 24px 64px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.04)',
            }}
          >
            {/* ── Header ── */}
            <div
              className="flex-shrink-0 px-5 pt-4 pb-3"
              style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}
            >
              {/* Top row: logo + status + close */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  {/* Avatar */}
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 font-black text-black text-sm"
                    style={{ background: 'linear-gradient(135deg,#c9a84c,#a67c32)' }}
                  >
                    T
                  </div>
                  <div>
                    <p className="text-white font-bold text-sm leading-none">{t('chat.open_button')}</p>
                    <p className="text-white/35 text-xs mt-0.5 font-medium">
                      {voiceConnected
                        ? `🟢 ${t('chat.voice_start')}`
                        : voiceConnecting
                        ? `⏳ ${t('chat.voice_connecting')}`
                        : '● Trilogy Trading LLC'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  {/* WhatsApp RFQ */}
                  {mode === 'chat' && showRfqButton && waStatus !== 'sent' && (
                    <button
                      onClick={handleWhatsAppRFQ}
                      disabled={waStatus !== 'idle'}
                      title="Send RFQ via WhatsApp"
                      className="flex items-center gap-1 text-xs font-semibold disabled:opacity-50 transition px-2 py-1 rounded-lg border"
                      style={{ color: '#25D366', borderColor: 'rgba(37,211,102,0.25)', background: 'rgba(37,211,102,0.06)' }}
                    >
                      {waStatus === 'extracting' || waStatus === 'sending'
                        ? <Loader2 size={10} className="animate-spin" />
                        : <WhatsAppIcon size={10} />}
                      {waStatus === 'extracting' ? t('chat.rfq_reading') : waStatus === 'sending' ? t('chat.rfq_opening') : waStatus === 'error' ? t('chat.rfq_retry') : t('chat.whatsapp_rfq')}
                    </button>
                  )}
                  {mode === 'chat' && waStatus === 'sent' && (
                    <span className="flex items-center gap-1 text-xs font-semibold" style={{ color: '#25D366' }}>
                      <CheckCircle size={10} /> {t('chat.rfq_sent')}
                    </span>
                  )}


                  {mode === 'chat' && (
                    <button
                      onClick={handleReset}
                      className="w-7 h-7 flex items-center justify-center rounded-lg text-white/55 hover:text-white/70 hover:bg-white/5 transition"
                      aria-label="New conversation"
                    >
                      <RotateCcw size={13} />
                    </button>
                  )}
                  <button
                    onClick={handleClose}
                    className="w-7 h-7 flex items-center justify-center rounded-lg text-white/55 hover:text-white/70 hover:bg-white/5 transition"
                    aria-label="Close"
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>

              {/* Mode switcher pills */}
              <div className="flex gap-1.5 p-1 rounded-xl" style={{ background: 'rgba(255,255,255,0.04)' }}>
                {(['chat', 'voice'] as Mode[]).map((m) => (
                  <button
                    key={m}
                    onClick={() => setMode(m)}
                    aria-label={m === 'chat' ? 'Chat mode' : 'Voice mode'}
                    aria-pressed={mode === m}
                    className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[0.6875rem] font-bold uppercase tracking-wider transition"
                    style={
                      mode === m
                        ? {
                            background: 'linear-gradient(135deg,#c9a84c,#a67c32)',
                            color: '#000',
                            boxShadow: '0 2px 8px rgba(201,168,76,0.3)',
                          }
                        : { color: 'rgba(255,255,255,0.35)' }
                    }
                  >
                    {m === 'chat' ? <MessageSquare size={11} /> : <Phone size={11} />}
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {/* ── Chat Mode ── */}
            {mode === 'chat' && (
              <>
                {/* Session-restore banner */}
                <AnimatePresence>
                  {sessionRestored && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                      className="flex items-center justify-between gap-3 px-4 py-2.5 text-[0.6875rem]"
                      style={{ background: 'rgba(201,168,76,0.08)', borderBottom: '1px solid rgba(201,168,76,0.12)' }}
                    >
                      <span className="text-amber-300/70 font-medium">{t('chat.session_restored')}</span>
                      <button
                        onClick={handleReset}
                        className="text-xs font-black uppercase tracking-widest text-amber-400/80 hover:text-amber-300 transition-colors shrink-0"
                      >
                        {t('chat.start_fresh')}
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3" style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.08) transparent' }}>
                  {messages.map((msg) => (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.18 }}
                      className={`flex items-end gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      {/* Agent avatar */}
                      {msg.role === 'agent' && (
                        <div
                          className="w-6 h-6 rounded-lg flex-shrink-0 flex items-center justify-center text-[0.6875rem] font-black text-black mb-0.5"
                          style={{ background: 'linear-gradient(135deg,#c9a84c,#a67c32)' }}
                        >
                          T
                        </div>
                      )}
                      <div
                        className="max-w-[80%] text-sm leading-relaxed px-3.5 py-2.5 whitespace-pre-wrap"
                        style={
                          msg.role === 'user'
                            ? {
                                background: 'linear-gradient(135deg,#c9a84c,#b8923c)',
                                color: '#000',
                                borderRadius: '16px 16px 4px 16px',
                                fontWeight: 500,
                              }
                            : {
                                background: 'rgba(255,255,255,0.05)',
                                border: '1px solid rgba(255,255,255,0.08)',
                                color: 'rgba(255,255,255,0.88)',
                                borderRadius: '4px 16px 16px 16px',
                              }
                        }
                      >
                        {msg.text}
                      </div>
                    </motion.div>
                  ))}

                  {chatLoading && (
                    <div className="flex items-end gap-2">
                      <div
                        className="w-6 h-6 rounded-lg flex-shrink-0 flex items-center justify-center text-[0.6875rem] font-black text-black"
                        style={{ background: 'linear-gradient(135deg,#c9a84c,#a67c32)' }}
                      >
                        T
                      </div>
                      <div
                        className="flex items-center gap-1 px-4 py-3"
                        style={{
                          background: 'rgba(255,255,255,0.05)',
                          border: '1px solid rgba(255,255,255,0.08)',
                          borderRadius: '4px 16px 16px 16px',
                        }}
                      >
                        {[0, 1, 2].map((d) => (
                          <motion.span
                            key={d}
                            className="w-1.5 h-1.5 rounded-full bg-[#c9a84c]"
                            animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.1, 0.8] }}
                            transition={{ duration: 1, repeat: Infinity, delay: d * 0.2 }}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {chatError && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl"
                      style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}
                    >
                      <p className="text-[0.6875rem] text-red-400/90 leading-snug flex-1">{chatError}</p>
                      <button
                        onClick={() => { const msg = lastUserMessageRef.current; setChatError(null); if (msg) handleSend(msg); }}
                        className="shrink-0 text-xs font-black uppercase tracking-widest text-red-400 hover:text-red-300 transition-colors px-2 py-1 rounded-lg border border-red-500/20 hover:border-red-400/40"
                      >
                        Retry
                      </button>
                    </motion.div>
                  )}
                  <div ref={bottomRef} />
                </div>

                {/* Input row */}
                <div
                  className="flex-shrink-0 px-3 py-3 flex items-center gap-2"
                  style={{ borderTop: '1px solid rgba(255,255,255,0.06)', background: 'rgba(0,0,0,0.2)' }}
                >
                  {hasSpeech && (
                    <button
                      onClick={toggleMic}
                      aria-label={listening ? 'Stop dictation' : 'Dictate message'}
                      className="flex-shrink-0 w-9 h-9 flex items-center justify-center rounded-xl transition"
                      style={
                        listening
                          ? { background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.4)', color: '#f87171' }
                          : { background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.4)' }
                      }
                    >
                      {listening
                        ? <motion.div animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 0.8, repeat: Infinity }}><MicOff size={15} /></motion.div>
                        : <Mic size={15} />}
                    </button>
                  )}
                  <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={listening ? t('chat.listening_placeholder') : t('chat.placeholder')}
                    aria-label="Chat message"
                    disabled={chatLoading}
                    className="flex-1 text-sm text-white placeholder-white/25 outline-none disabled:opacity-50 bg-transparent"
                    style={{
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      borderRadius: 12,
                      padding: '9px 14px',
                      transition: 'border-color 0.2s',
                    }}
                    onFocus={(e) => (e.target.style.borderColor = 'rgba(201,168,76,0.4)')}
                    onBlur={(e) => (e.target.style.borderColor = 'rgba(255,255,255,0.08)')}
                  />
                  <button
                    onClick={() => handleSend()}
                    disabled={!input.trim() || chatLoading}
                    aria-label="Send message"
                    className="flex-shrink-0 w-9 h-9 flex items-center justify-center rounded-xl transition disabled:opacity-30 disabled:cursor-not-allowed"
                    style={{ background: 'linear-gradient(135deg,#c9a84c,#a67c32)', color: '#000' }}
                  >
                    <Send size={15} />
                  </button>
                </div>
              </>
            )}

            {/* ── Voice Mode ── */}
            {mode === 'voice' && (
              <div className="flex-1 flex flex-col overflow-hidden">
                {/* Center stage */}
                <div className="flex-1 flex flex-col items-center justify-center px-6 py-6 gap-6">

                  {/* Orb */}
                  <div className="relative flex items-center justify-center">
                    {/* Outer rings when active */}
                    {voiceConnected && (
                      <>
                        {[1, 2, 3].map((ring) => (
                          <motion.div
                            key={ring}
                            className="absolute rounded-full"
                            style={{
                              width: 76 + ring * 28,
                              height: 76 + ring * 28,
                              border: `1px solid rgba(201,168,76,${0.18 - ring * 0.05})`,
                            }}
                            animate={{ scale: [1, 1.06, 1], opacity: [0.6, 0.2, 0.6] }}
                            transition={{ duration: 2 + ring * 0.4, repeat: Infinity, delay: ring * 0.3 }}
                          />
                        ))}
                      </>
                    )}

                    {/* Core orb */}
                    <motion.div
                      animate={
                        isAiSpeaking
                          ? { scale: [1, 1.08, 1] }
                          : isUserSpeaking
                          ? { scale: [1, 1.04, 1] }
                          : { scale: 1 }
                      }
                      transition={{ duration: 0.6, repeat: Infinity }}
                      className="relative w-20 h-20 rounded-full flex items-center justify-center"
                      style={{
                        background: voiceConnected
                          ? 'linear-gradient(135deg,#c9a84c,#a67c32)'
                          : 'rgba(255,255,255,0.04)',
                        border: voiceConnected
                          ? '2px solid rgba(201,168,76,0.6)'
                          : '2px solid rgba(255,255,255,0.1)',
                        boxShadow: voiceConnected
                          ? '0 0 40px rgba(201,168,76,0.25), inset 0 1px 0 rgba(255,255,255,0.2)'
                          : 'none',
                      }}
                    >
                      <span
                        className="font-black text-2xl"
                        style={{ color: voiceConnected ? '#000' : 'rgba(255,255,255,0.2)' }}
                      >
                        {voiceConnecting ? (
                          <Loader2 size={28} className="animate-spin" style={{ color: '#c9a84c' }} />
                        ) : (
                          'T'
                        )}
                      </span>
                    </motion.div>
                  </div>

                  {/* Status label */}
                  <div className="text-center space-y-1">
                    <p className="text-white font-semibold text-sm">
                      {voiceConnecting
                        ? t('chat.voice_connecting')
                        : voiceConnected
                        ? isAiSpeaking
                          ? t('chat.voice_ai_speaking')
                          : isUserSpeaking
                          ? t('chat.voice_user_speaking')
                          : t('chat.voice_ready')
                        : t('chat.voice_title')}
                    </p>
                    <p className="text-white/55 text-[0.6875rem]">
                      {voiceConnected
                        ? t('chat.voice_powered')
                        : t('chat.voice_description')}
                    </p>
                  </div>

                  {/* Visualizers */}
                  {voiceConnected && (
                    <div className="w-full space-y-3">
                      <div className="space-y-1.5">
                        <div className="flex justify-between text-[0.6875rem] font-bold uppercase tracking-[0.25em] text-white/50">
                          <span>{t('chat.agent_label')}</span>
                          <span style={{ color: isAiSpeaking ? '#c9a84c' : undefined }}>
                            {isAiSpeaking ? t('chat.agent_speaking') : t('chat.agent_listening')}
                          </span>
                        </div>
                        <AudioVisualizer isActive={voiceConnected} isSpeaking={isAiSpeaking} role="ai" />
                      </div>
                      <div className="space-y-1.5">
                        <div className="flex justify-between text-[0.6875rem] font-bold uppercase tracking-[0.25em] text-white/50">
                          <span>{t('chat.user_label')}</span>
                          <span style={{ color: isUserSpeaking ? '#10b981' : undefined }}>
                            {isUserSpeaking ? t('chat.user_transmitting') : t('chat.user_mic_ready')}
                          </span>
                        </div>
                        <AudioVisualizer isActive={voiceConnected} isSpeaking={isUserSpeaking} role="user" />
                      </div>
                    </div>
                  )}

                  {/* Log */}
                  {voiceLogs.length > 0 && (
                    <div
                      className="w-full rounded-xl px-3 py-2.5 space-y-0.5 max-h-20 overflow-y-auto"
                      style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}
                    >
                      {voiceLogs.map((log, i) => (
                        <p key={i} className="text-xs leading-snug" style={{ color: log.startsWith('You:') ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.3)' }}>
                          {log}
                        </p>
                      ))}
                    </div>
                  )}

                  {voiceError && (
                    <div
                      className="w-full rounded-xl px-3 py-2.5 text-[0.6875rem]"
                      style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#fca5a5' }}
                    >
                      {voiceError}
                    </div>
                  )}
                </div>

                {/* Call button */}
                <div className="flex-shrink-0 px-5 pb-5">
                  <AnimatePresence mode="wait">
                    {!voiceConnected ? (
                      <motion.button
                        key="connect"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 8 }}
                        onClick={connectVoice}
                        disabled={voiceConnecting}
                        whileTap={{ scale: 0.97 }}
                        className="w-full py-4 flex items-center justify-center gap-2.5 rounded-2xl font-bold text-sm uppercase tracking-widest disabled:opacity-50 transition-shadow"
                        style={{
                          background: 'linear-gradient(135deg,#c9a84c,#a67c32)',
                          color: '#000',
                          boxShadow: '0 8px 24px rgba(201,168,76,0.3)',
                        }}
                      >
                        {voiceConnecting
                          ? <><Loader2 size={16} className="animate-spin" /> {t('chat.voice_connecting')}</>
                          : <><Phone size={16} /> {t('chat.voice_start')}</>}
                      </motion.button>
                    ) : (
                      <motion.button
                        key="disconnect"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 8 }}
                        onClick={disconnectVoice}
                        whileTap={{ scale: 0.97 }}
                        className="w-full py-4 flex items-center justify-center gap-2.5 rounded-2xl font-bold text-sm uppercase tracking-widest text-white transition"
                        style={{ background: 'linear-gradient(135deg,#dc2626,#b91c1c)', boxShadow: '0 8px 24px rgba(220,38,38,0.3)' }}
                      >
                        <PhoneOff size={16} /> {t('chat.voice_end')}
                      </motion.button>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            )}

            {/* ── Footer ── */}
            <div
              className="flex-shrink-0 text-center py-2 text-[0.6875rem] font-medium tracking-widest uppercase"
              style={{ color: 'rgba(255,255,255,0.1)', borderTop: '1px solid rgba(255,255,255,0.04)' }}
            >
              {t('chat.footer')}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
