import React, { useEffect, useRef } from 'react';

interface AudioVisualizerProps {
  isActive: boolean;
  isSpeaking: boolean;
  role: 'user' | 'ai';
}

const GOLD = '#c9a84c';
const GREEN = '#10b981';
const IDLE_COLOR = '#1e293b';
const BAR_COUNT = 28;

const AudioVisualizer: React.FC<AudioVisualizerProps> = ({ isActive, isSpeaking, role }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const color = role === 'ai' ? GOLD : GREEN;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const render = (time: number) => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      if (!isActive) {
        // flat idle line — draw once, no next frame
        ctx.beginPath();
        ctx.strokeStyle = IDLE_COLOR;
        ctx.lineWidth = 2;
        ctx.moveTo(0, h / 2);
        ctx.lineTo(w, h / 2);
        ctx.stroke();
        return;
      }

      // For reduced-motion users draw a single static bar pattern, no RAF loop
      if (prefersReduced) {
        const slotW = w / BAR_COUNT;
        const barW = Math.max(2, slotW - 3);
        ctx.fillStyle = isSpeaking ? color : `${color}55`;
        for (let i = 0; i < BAR_COUNT; i++) {
          const barH = isSpeaking ? h * 0.5 : 4;
          ctx.beginPath();
          ctx.roundRect(i * slotW + (slotW - barW) / 2, (h - barH) / 2, barW, barH, 2);
          ctx.fill();
        }
        return;
      }

      const slotW = w / BAR_COUNT;
      const barW = Math.max(2, slotW - 3);

      for (let i = 0; i < BAR_COUNT; i++) {
        let barH = 4;
        if (isSpeaking) {
          // layered sine waves for organic movement
          const wave1 = Math.abs(Math.sin(time * 0.004 + i * 0.55));
          const wave2 = Math.abs(Math.sin(time * 0.007 + i * 0.9 + 1.2));
          barH = Math.max(4, (wave1 * 0.65 + wave2 * 0.35) * h * 0.82);
        }

        const x = i * slotW + (slotW - barW) / 2;
        const y = (h - barH) / 2;

        // glow effect when speaking
        if (isSpeaking) {
          ctx.shadowColor = color;
          ctx.shadowBlur = 4;
        } else {
          ctx.shadowBlur = 0;
        }

        ctx.fillStyle = isSpeaking ? color : `${color}55`;
        ctx.beginPath();
        ctx.roundRect(x, y, barW, barH, 2);
        ctx.fill();
      }

      ctx.shadowBlur = 0;
      // Only keep the loop alive while speaking. When active-but-idle the bars are
      // static, so re-requesting a frame just redraws an identical image ~60×/s.
      if (isSpeaking) rafRef.current = requestAnimationFrame(render);
    };

    rafRef.current = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafRef.current);
  }, [isActive, isSpeaking, role]);

  return (
    <canvas
      ref={canvasRef}
      width={320}
      height={56}
      className="w-full rounded-lg"
      style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
    />
  );
};

export default AudioVisualizer;
