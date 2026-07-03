import { describe, it, expect, beforeEach } from 'vitest'
import { createTradeDeskAgent, extractRFQ } from '@/services/tradeDeskAgent'

// The agent persists to sessionStorage (jsdom provides it) — reset between tests.
beforeEach(() => {
  sessionStorage.clear()
})

describe('tradeDeskAgent (local rule-based)', () => {
  describe('interface', () => {
    it('returns an object with the correct interface', () => {
      const agent = createTradeDeskAgent('test')
      expect(typeof agent.sendMessage).toBe('function')
      expect(typeof agent.resetChat).toBe('function')
    })
  })

  describe('intent routing', () => {
    it('asks a clarifying question for an unclear first message', async () => {
      const agent = createTradeDeskAgent('t1')
      const reply = await agent.sendMessage('hello')
      expect(reply.toLowerCase()).toContain('quote')
    })

    it('starts the RFQ flow on a buy inquiry and asks for the name first', async () => {
      const agent = createTradeDeskAgent('t2')
      const reply = await agent.sendMessage('I want to buy urea')
      expect(reply).toContain('full name')
    })

    it('starts the meeting flow on a scheduling request', async () => {
      const agent = createTradeDeskAgent('t3')
      const reply = await agent.sendMessage('I want to schedule a meeting')
      expect(reply.toLowerCase()).toContain('call')
    })

    it('defaults to RFQ after one failed clarification', async () => {
      const agent = createTradeDeskAgent('t4')
      await agent.sendMessage('xyz')
      const reply = await agent.sendMessage('abc')
      expect(reply).toContain('full name')
    })
  })

  describe('slot filling', () => {
    it('collects answers and walks through the RFQ fields in order', async () => {
      const agent = createTradeDeskAgent('t5')
      await agent.sendMessage('I need a quote')
      const r2 = await agent.sendMessage('John Smith')          // full_name
      expect(r2.toLowerCase()).toContain('company')
      const r3 = await agent.sendMessage('Acme Corp')           // company_name
      expect(r3.toLowerCase()).toContain('country')
    })

    it('re-asks once on an invalid email, then accepts', async () => {
      const agent = createTradeDeskAgent('t6')
      await agent.sendMessage('quote please')
      await agent.sendMessage('John')       // name
      await agent.sendMessage('Acme')       // company
      await agent.sendMessage('Jordan')     // country
      await agent.sendMessage('+962791234567') // phone
      const retry = await agent.sendMessage('not-an-email')
      expect(retry.toLowerCase()).toContain('email')
      const next = await agent.sendMessage('still-not-an-email')
      // accepted on second attempt — moves to buy/sell question
      expect(next.toLowerCase()).toContain('buy')
    })

    it('treats "skip" as a null answer and moves on', async () => {
      const agent = createTradeDeskAgent('t7')
      await agent.sendMessage('quote please')
      const r = await agent.sendMessage('skip') // full_name skipped
      expect(r.toLowerCase()).toContain('company')
    })
  })

  describe('FAQ interception', () => {
    it('answers a pricing question without giving a price', async () => {
      const agent = createTradeDeskAgent('t8')
      const reply = await agent.sendMessage('how much is urea?')
      expect(reply).toContain('Pricing depends on')
      expect(reply).not.toMatch(/\$\d/)
    })

    it('answers a contact question with company phone numbers', async () => {
      const agent = createTradeDeskAgent('t9')
      const reply = await agent.sendMessage('what is your phone number?')
      expect(reply).toContain('+962 79 656 4791')
    })
  })

  describe('language handling', () => {
    it('replies in Arabic to an Arabic message', async () => {
      const agent = createTradeDeskAgent('t10')
      const reply = await agent.sendMessage('أريد شراء يوريا')
      expect(/[؀-ۿ]/.test(reply)).toBe(true)
    })
  })

  describe('resetChat', () => {
    it('starts over after reset', async () => {
      const agent = createTradeDeskAgent('t11')
      await agent.sendMessage('I need a quote')
      await agent.sendMessage('John Smith')
      agent.resetChat()
      const reply = await agent.sendMessage('hello')
      expect(reply.toLowerCase()).toContain('quote') // clarifying question again
    })
  })

  describe('extractRFQ', () => {
    it('returns the slots collected by the agent', async () => {
      const agent = createTradeDeskAgent('t12')
      await agent.sendMessage('I need a quote')
      await agent.sendMessage('John Smith')   // full_name
      await agent.sendMessage('Acme Corp')    // company_name
      const rfq = await extractRFQ([{ role: 'user', text: 'irrelevant' }])
      expect(rfq.full_name).toBe('John Smith')
      expect(rfq.company_name).toBe('Acme Corp')
    })

    it('falls back to regex extraction of email and phone from the transcript', async () => {
      const rfq = await extractRFQ([
        { role: 'user', text: 'reach me at john@acme.com or +962 79 123 4567' },
      ])
      expect(rfq.email).toBe('john@acme.com')
      expect(rfq.phone_whatsapp).toContain('+962')
    })

    it('returns null fields when nothing was captured', async () => {
      const rfq = await extractRFQ([{ role: 'user', text: 'hello' }])
      expect(rfq.product).toBeNull()
      expect(rfq.email).toBeNull()
    })
  })
})
