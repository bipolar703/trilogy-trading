import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest'

// ── vi.hoisted() ensures these refs exist before vi.mock() factory runs ──────
const { mockAddDoc, mockServerTimestamp, mockCollection, mockExtractRFQ } =
  vi.hoisted(() => ({
    mockAddDoc:          vi.fn(),
    mockServerTimestamp: vi.fn(() => 'SERVER_TIMESTAMP'),
    mockCollection:      vi.fn(() => 'mock-collection-ref'),
    mockExtractRFQ:      vi.fn().mockResolvedValue({}),
  }))

vi.mock('@/lib/firebase', () => ({ app: {}, initAppCheck: vi.fn() }))
vi.mock('firebase/firestore/lite', () => ({
  getFirestore: vi.fn(() => ({})),
  collection: mockCollection,
  addDoc: mockAddDoc,
  serverTimestamp: mockServerTimestamp,
}))
vi.mock('@/services/tradeDeskAgent', () => ({ extractRFQ: mockExtractRFQ }))

import {
  saveLeadToFirestore,
  saveContactLead,
  saveDatasheetRequest,
  type ContactFormData,
  type DatasheetRequestForm,
} from '@/services/leadsService'

const SAMPLE_REQUEST: DatasheetRequestForm = {
  name:    'Lin Wei',
  company: 'Shandong Steel Imports',
  email:   'lin@example.com',
  phone:   '',
}
const SAMPLE_SHEET = { id: 'rock-phosphate-70-72', title: 'Rock Phosphate', grade: '70–72% BPL' }

const SAMPLE_FORM: ContactFormData = {
  product:     'fertilizers',
  volume:      '500 MT',
  destination: 'Aqaba, Jordan',
  incoterm:    'CIF',
  timeline:    'standard',
  payment:     'lc',
  name:        'Ahmed Al-Rashidi',
  company:     'Al-Rashidi Trading',
  email:       'ahmed@example.com',
  phone:       '+962799000000',
  message:     'Need NPK 20-20-20',
}

// Each test gets a system time 60 s later than the previous — this ensures the
// module-level cooldown (30 s) never bleeds from one test into the next.
let baseTime = new Date('2026-01-01T00:00:00Z').getTime()

describe('leadsService', () => {
  beforeEach(() => {
    vi.resetAllMocks()   // clears calls AND the mockResolvedValueOnce queue
    vi.useFakeTimers()
    baseTime += 90_000   // 90 s gap — safely past the 30 s cooldown + any in-test advances
    vi.setSystemTime(baseTime)
    mockExtractRFQ.mockResolvedValue({})
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  // ── helpers ──────────────────────────────────────────────────────────────
  function firstCallSecondArg() {
    expect(mockAddDoc).toHaveBeenCalled()
    return mockAddDoc.mock.calls[0][1] as Record<string, unknown>
  }

  describe('saveContactLead', () => {
    it('returns the document id on success', async () => {
      mockAddDoc.mockResolvedValueOnce({ id: 'doc-abc-123' })
      const id = await saveContactLead(SAMPLE_FORM)
      expect(id).toBe('doc-abc-123')
    })

    it('calls Firestore addDoc with correctly mapped fields', async () => {
      mockAddDoc.mockResolvedValueOnce({ id: 'doc-xyz' })
      await saveContactLead(SAMPLE_FORM)

      const lead = firstCallSecondArg()
      expect(lead.source).toBe('contact_form')
      expect(lead.full_name).toBe('Ahmed Al-Rashidi')
      expect(lead.company_name).toBe('Al-Rashidi Trading')
      expect(lead.email).toBe('ahmed@example.com')
      expect(lead.product).toBe('fertilizers')
      expect(lead.quantity).toBe('500 MT')
      expect(lead.destination).toBe('Aqaba, Jordan')
      expect(lead.incoterms).toBe('CIF')
      expect(lead.timeline).toBe('standard')
      expect(lead.payment_notes).toBe('lc')
    })

    it('sets buy_or_sell to "buy" for contact form submissions', async () => {
      mockAddDoc.mockResolvedValueOnce({ id: 'doc-buy' })
      await saveContactLead(SAMPLE_FORM)
      expect(firstCallSecondArg().buy_or_sell).toBe('buy')
    })

    it('returns null when Firestore throws', async () => {
      mockAddDoc.mockRejectedValueOnce(new Error('Firestore unavailable'))
      const id = await saveContactLead(SAMPLE_FORM)
      expect(id).toBeNull()
    })

    it('returns null on cooldown (second call within 30 s)', async () => {
      mockAddDoc.mockResolvedValue({ id: 'doc-1' })

      await saveContactLead(SAMPLE_FORM)

      // Advance only 10 s — still inside the 30 s cooldown window
      vi.advanceTimersByTime(10_000)

      const id = await saveContactLead(SAMPLE_FORM)
      expect(id).toBeNull()
      expect(mockAddDoc).toHaveBeenCalledTimes(1) // only first call reached Firestore
    })

    it('saves again after the cooldown window expires', async () => {
      mockAddDoc.mockResolvedValue({ id: 'doc-2' })

      await saveContactLead(SAMPLE_FORM)
      vi.advanceTimersByTime(31_000) // past 30 s cooldown
      await saveContactLead(SAMPLE_FORM)

      expect(mockAddDoc).toHaveBeenCalledTimes(2)
    })

    it('maps empty strings to null', async () => {
      mockAddDoc.mockResolvedValueOnce({ id: 'doc-opt' })
      await saveContactLead({ ...SAMPLE_FORM, company: '', message: '' })

      const lead = firstCallSecondArg()
      expect(lead.company_name).toBeNull()
      expect(lead.intent_summary).toBeNull()
    })
  })

  describe('saveLeadToFirestore', () => {
    it('returns null when there are no user messages', async () => {
      const messages = [{ role: 'agent' as const, text: 'Hello!' }]
      const result = await saveLeadToFirestore(messages, 'chat')
      expect(result).toBeNull()
      expect(mockAddDoc).not.toHaveBeenCalled()
    })

    it('saves when at least one user message is present', async () => {
      mockAddDoc.mockResolvedValueOnce({ id: 'lead-99' })
      const messages = [
        { role: 'agent' as const, text: 'Hello!' },
        { role: 'user' as const, text: 'I want 200 MT of urea' },
      ]

      const id = await saveLeadToFirestore(messages, 'chat')
      expect(id).toBe('lead-99')
      expect(mockAddDoc).toHaveBeenCalledOnce()
    })

    it('sets source field correctly for voice calls', async () => {
      mockAddDoc.mockResolvedValueOnce({ id: 'voice-lead-1' })
      const messages = [{ role: 'user' as const, text: 'I need copper wire' }]

      await saveLeadToFirestore(messages, 'voice')
      expect(firstCallSecondArg().source).toBe('voice')
    })

    it('builds a raw_transcript from all messages in order', async () => {
      mockAddDoc.mockResolvedValueOnce({ id: 'tx-1' })
      const messages = [
        { role: 'agent' as const, text: 'Hi there!' },
        { role: 'user' as const, text: 'I need fertilizers' },
      ]

      await saveLeadToFirestore(messages, 'chat')

      const lead = firstCallSecondArg()
      expect(lead.raw_transcript as string).toContain('Agent: Hi there!')
      expect(lead.raw_transcript as string).toContain('Customer: I need fertilizers')
    })

    it('records transcript_length as the total message count', async () => {
      mockAddDoc.mockResolvedValueOnce({ id: 'len-1' })
      const messages = [
        { role: 'agent' as const, text: 'Hi' },
        { role: 'user' as const, text: 'Hello' },
        { role: 'agent' as const, text: 'How can I help?' },
        { role: 'user' as const, text: 'I need metals' },
      ]

      await saveLeadToFirestore(messages, 'chat')
      expect(firstCallSecondArg().transcript_length).toBe(4)
    })
  })

  describe('saveDatasheetRequest', () => {
    it('writes a lead with source "datasheet", product = title + grade, and the datasheet id in the summary', async () => {
      mockAddDoc.mockResolvedValueOnce({ id: 'datasheet0123456789a' })

      const id = await saveDatasheetRequest(SAMPLE_REQUEST, SAMPLE_SHEET)

      expect(id).toBe('datasheet0123456789a')
      const lead = firstCallSecondArg()
      expect(lead).toMatchObject({
        source: 'datasheet',
        full_name: 'Lin Wei',
        company_name: 'Shandong Steel Imports',
        email: 'lin@example.com',
        phone_whatsapp: null,
        buy_or_sell: 'buy',
        product: 'Rock Phosphate 70–72% BPL',
        intent_summary: 'Datasheet request: rock-phosphate-70-72',
        transcript_length: 1,
        saved_at: 'SERVER_TIMESTAMP',
      })
      for (const k of ['country', 'specs', 'quantity', 'incoterms', 'origin', 'destination', 'timeline', 'payment_notes', 'meeting_requested']) {
        expect(lead[k], k).toBeNull()
      }
      expect(lead.raw_transcript).toContain('rock-phosphate-70-72')
      // Exactly the 20 keys isValidLead() allows — an extra key is a rules rejection.
      expect(Object.keys(lead)).toHaveLength(20)
    })

    it('keeps the phone when given', async () => {
      mockAddDoc.mockResolvedValueOnce({ id: 'datasheet0123456789b' })
      await saveDatasheetRequest({ ...SAMPLE_REQUEST, phone: '+86 138 0000 0000' }, SAMPLE_SHEET)
      expect(firstCallSecondArg().phone_whatsapp).toBe('+86 138 0000 0000')
    })

    it('returns null when Firestore throws', async () => {
      mockAddDoc.mockRejectedValueOnce(new Error('permission-denied'))
      expect(await saveDatasheetRequest(SAMPLE_REQUEST, SAMPLE_SHEET)).toBeNull()
    })

    it('has its own cooldown, separate from the contact form', async () => {
      mockAddDoc.mockResolvedValue({ id: 'datasheet0123456789c' })
      await saveContactLead(SAMPLE_FORM)
      expect(await saveDatasheetRequest(SAMPLE_REQUEST, SAMPLE_SHEET)).toBe('datasheet0123456789c')
      expect(await saveDatasheetRequest(SAMPLE_REQUEST, SAMPLE_SHEET)).toBeNull()
    })
  })

  describe('lead alert', () => {
    afterEach(() => {
      vi.unstubAllEnvs()
      vi.unstubAllGlobals()
    })

    it('posts a datasheet request to lead-alert.php after a successful save', async () => {
      vi.stubEnv('DEV', false)
      const fetchMock = vi.fn().mockResolvedValue({ ok: true })
      vi.stubGlobal('fetch', fetchMock)
      mockAddDoc.mockResolvedValueOnce({ id: 'datasheet0123456789d' })

      await saveDatasheetRequest(SAMPLE_REQUEST, SAMPLE_SHEET)

      const body = JSON.parse(fetchMock.mock.calls[0][1].body)
      expect(body).toMatchObject({ id: 'datasheet0123456789d', source: 'datasheet', product: 'Rock Phosphate 70–72% BPL' })
    })

    it('sends no alert when a datasheet request fails to save', async () => {
      vi.stubEnv('DEV', false)
      const fetchMock = vi.fn()
      vi.stubGlobal('fetch', fetchMock)
      mockAddDoc.mockRejectedValueOnce(new Error('permission-denied'))

      await saveDatasheetRequest(SAMPLE_REQUEST, SAMPLE_SHEET)

      expect(fetchMock).not.toHaveBeenCalled()
    })

    it('posts the saved lead to lead-alert.php with keepalive, without saved_at', async () => {
      vi.stubEnv('DEV', false)
      const fetchMock = vi.fn().mockResolvedValue({ ok: true })
      vi.stubGlobal('fetch', fetchMock)
      mockAddDoc.mockResolvedValueOnce({ id: 'abcdefghij0123456789' })

      await saveContactLead(SAMPLE_FORM)

      expect(fetchMock).toHaveBeenCalledWith(
        '/api/lead-alert.php',
        expect.objectContaining({ method: 'POST', keepalive: true }),
      )
      const body = JSON.parse(fetchMock.mock.calls[0][1].body)
      expect(body).toMatchObject({ id: 'abcdefghij0123456789', source: 'contact_form', email: 'ahmed@example.com' })
      expect(body).not.toHaveProperty('saved_at')
    })

    it('sends no alert when the Firestore save fails', async () => {
      vi.stubEnv('DEV', false)
      const fetchMock = vi.fn()
      vi.stubGlobal('fetch', fetchMock)
      mockAddDoc.mockRejectedValueOnce(new Error('permission-denied'))

      await saveContactLead(SAMPLE_FORM)

      expect(fetchMock).not.toHaveBeenCalled()
    })
  })
})
