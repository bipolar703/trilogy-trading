import { describe, it, expect, vi, beforeEach } from 'vitest'

// ── Hoisted mock refs — must exist before vi.mock() factories run ─────────────
const {
  mockGoogleGenAI,
  mockSendMessage,
  mockGenerateContent,
  mockChatsCreate,
  mockReadSession,
  mockWriteSession,
  mockClearSession,
} = vi.hoisted(() => ({
  mockGoogleGenAI:     vi.fn(),
  mockSendMessage:     vi.fn(),
  mockGenerateContent: vi.fn(),
  mockChatsCreate:     vi.fn(),
  mockReadSession:     vi.fn(() => [] as unknown[]),
  mockWriteSession:    vi.fn(),
  mockClearSession:    vi.fn(),
}))

// GoogleGenAI is wired to the hoisted mockGoogleGenAI ref so that
// mockGoogleGenAI.mockImplementation() in beforeEach survives vi.resetAllMocks().
vi.mock('@google/genai', () => ({ GoogleGenAI: mockGoogleGenAI }))
vi.mock('firebase/functions',        () => ({ getFunctions: vi.fn(() => ({})), httpsCallable: vi.fn() }))
vi.mock('@/lib/firebase',            () => ({ app: {} }))
vi.mock('@/config/systemPrompt',     () => ({ SYSTEM_PROMPT: 'Test system prompt' }))
vi.mock('@/lib/sessionStorageUtils', () => ({
  readSession:  mockReadSession,
  writeSession: mockWriteSession,
  clearSession: mockClearSession,
}))

import type { GoogleGenAI } from '@google/genai'
import { createTradeDeskAgent, extractRFQ } from '@/services/tradeDeskAgent'

describe('tradeDeskAgent', () => {
  beforeEach(() => {
    vi.resetAllMocks()

    // Re-wire GoogleGenAI after vi.resetAllMocks() clears its implementation.
    // devGenAIInstance in tradeDeskAgent is module-level and cached, so new
    // GoogleGenAI() must return a properly-shaped object on every call.
    mockGoogleGenAI.mockImplementation(() => ({
      chats:  { create: mockChatsCreate },
      models: { generateContent: mockGenerateContent },
    }) as unknown as InstanceType<typeof GoogleGenAI>)

    mockReadSession.mockImplementation(() => [])
    mockChatsCreate.mockReturnValue({ sendMessage: mockSendMessage })
    mockSendMessage.mockResolvedValue({ text: 'Mock AI reply' })
    mockGenerateContent.mockResolvedValue({ text: '{"product":"Urea"}' })
  })

  describe('createTradeDeskAgent', () => {
    it('returns an object with the correct interface', () => {
      const agent = createTradeDeskAgent('test')
      expect(typeof agent.sendMessage).toBe('function')
      expect(typeof agent.resetChat).toBe('function')
      expect(typeof agent.getApiHistory).toBe('function')
    })

    it('starts with empty history when session is empty', () => {
      const agent = createTradeDeskAgent('fresh')
      expect(agent.getApiHistory()).toEqual([])
    })

    it('rehydrates history from sessionStorage on creation', () => {
      const stored = [
        { role: 'user',  parts: [{ text: 'Hello' }] },
        { role: 'model', parts: [{ text: 'Hi!' }] },
      ]
      mockReadSession.mockReturnValue(stored)
      const agent = createTradeDeskAgent('rehydrate')
      expect(agent.getApiHistory()).toEqual(stored)
    })

    it('calls readSession with the namespaced storage key', () => {
      createTradeDeskAgent('myagent')
      expect(mockReadSession).toHaveBeenCalledWith('tradedesk_api_history_myagent', [])
    })
  })

  describe('sendMessage', () => {
    it('returns the reply text from the model', async () => {
      mockSendMessage.mockResolvedValueOnce({ text: 'Hello, how can I help?' })
      const agent = createTradeDeskAgent('send-test')
      expect(await agent.sendMessage('Hi')).toBe('Hello, how can I help?')
    })

    it('appends both the user turn and model turn to history', async () => {
      mockSendMessage.mockResolvedValueOnce({ text: 'Agent reply' })
      const agent = createTradeDeskAgent('history-test')
      await agent.sendMessage('User message')
      expect(agent.getApiHistory()).toEqual([
        { role: 'user',  parts: [{ text: 'User message' }] },
        { role: 'model', parts: [{ text: 'Agent reply' }] },
      ])
    })

    it('accumulates history across multiple calls', async () => {
      mockSendMessage
        .mockResolvedValueOnce({ text: 'First reply' })
        .mockResolvedValueOnce({ text: 'Second reply' })
      const agent = createTradeDeskAgent('multi-call')
      await agent.sendMessage('First')
      await agent.sendMessage('Second')
      expect(agent.getApiHistory()).toHaveLength(4)
    })

    it('calls writeSession after each message to persist history', async () => {
      const agent = createTradeDeskAgent('persist-test')
      await agent.sendMessage('Hello')
      expect(mockWriteSession).toHaveBeenCalledOnce()
    })
  })

  describe('resetChat', () => {
    it('clears all accumulated history', async () => {
      const agent = createTradeDeskAgent('reset-test')
      await agent.sendMessage('Some message')
      agent.resetChat()
      expect(agent.getApiHistory()).toEqual([])
    })

    it('calls clearSession with the correct namespaced key', () => {
      const agent = createTradeDeskAgent('clear-test')
      agent.resetChat()
      expect(mockClearSession).toHaveBeenCalledWith('tradedesk_api_history_clear-test')
    })
  })

  describe('agent independence', () => {
    it('agents with different instanceIds have isolated histories', async () => {
      const agent1 = createTradeDeskAgent('a1')
      const agent2 = createTradeDeskAgent('a2')
      await agent1.sendMessage('Hello from 1')
      expect(agent1.getApiHistory()).toHaveLength(2)
      expect(agent2.getApiHistory()).toHaveLength(0)
    })

    it('resetting one agent does not affect another', async () => {
      const agent1 = createTradeDeskAgent('r1')
      const agent2 = createTradeDeskAgent('r2')
      await agent1.sendMessage('message')
      await agent2.sendMessage('message')
      agent1.resetChat()
      expect(agent1.getApiHistory()).toHaveLength(0)
      expect(agent2.getApiHistory()).toHaveLength(2)
    })
  })

  describe('extractRFQ', () => {
    it('returns parsed fields from a clean JSON response', async () => {
      mockGenerateContent.mockResolvedValueOnce({
        text: '{"product":"Urea","quantity":"200 MT","full_name":"John Smith"}',
      })
      const result = await extractRFQ([{ role: 'user', text: 'I need 200 MT of Urea' }])
      expect(result.product).toBe('Urea')
      expect(result.quantity).toBe('200 MT')
      expect(result.full_name).toBe('John Smith')
    })

    it('extracts JSON embedded within prose', async () => {
      mockGenerateContent.mockResolvedValueOnce({
        text: 'Here is the data: {"product":"Copper","quantity":"50 MT"}',
      })
      const result = await extractRFQ([{ role: 'user', text: 'Copper inquiry' }])
      expect(result.product).toBe('Copper')
    })

    it('returns empty object when response contains no valid JSON', async () => {
      mockGenerateContent.mockResolvedValueOnce({ text: 'no json here at all' })
      expect(await extractRFQ([{ role: 'user', text: 'test' }])).toEqual({})
    })

    it('formats both roles correctly in the transcript sent to the model', async () => {
      await extractRFQ([
        { role: 'agent', text: 'Hello' },
        { role: 'user',  text: 'I need fertilizers' },
      ])
      const prompt = mockGenerateContent.mock.calls[0][0].contents[0].parts[0].text as string
      expect(prompt).toContain('Agent: Hello')
      expect(prompt).toContain('Customer: I need fertilizers')
    })
  })
})
