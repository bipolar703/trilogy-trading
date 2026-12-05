import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest'
import userEvent from '@testing-library/user-event'

const { mockAddDoc, mockServerTimestamp, mockCollection, mockExtractRFQ, firestoreMock } =
  vi.hoisted(() => {
    const mocks = {
      mockAddDoc:          vi.fn(),
      mockServerTimestamp: vi.fn(() => 'SERVER_TIMESTAMP'),
      mockCollection:      vi.fn(() => 'mock-collection-ref'),
      mockExtractRFQ:      vi.fn().mockResolvedValue({}),
    }
    // Both Firestore entry points get the same mock, so this test holds whether
    // leadsService writes via the full SDK (`db`) or Firestore Lite (`getFirestore(app)`).
    const firestoreMock = () => ({
      getFirestore: () => ({}),
      collection: mocks.mockCollection,
      addDoc: mocks.mockAddDoc,
      serverTimestamp: mocks.mockServerTimestamp,
    })
    return { ...mocks, firestoreMock }
  })

vi.mock('@/lib/firebase', () => ({ app: {}, db: {}, initAppCheck: vi.fn() }))
vi.mock('firebase/firestore', () => firestoreMock())
vi.mock('firebase/firestore/lite', () => firestoreMock())
vi.mock('@/services/tradeDeskAgent', () => ({ extractRFQ: mockExtractRFQ }))

import Contact from '@/pages/Contact'
import { renderWithProviders, screen, waitFor } from '@/test/test-utils'

type User = ReturnType<typeof userEvent.setup>

// Only Date is faked: the leadsService cooldown reads Date.now(), while
// userEvent and React still need real timers. Each test starts 90 s after the
// previous one so a successful save never leaves the cooldown armed for the next.
let baseTime = new Date('2026-01-01T00:00:00Z').getTime()

beforeEach(() => {
  vi.resetAllMocks()
  mockServerTimestamp.mockReturnValue('SERVER_TIMESTAMP')
  mockCollection.mockReturnValue('mock-collection-ref')
  mockExtractRFQ.mockResolvedValue({})
  vi.useFakeTimers({ toFake: ['Date'] })
  baseTime += 90_000
  vi.setSystemTime(baseTime)
  vi.spyOn(console, 'error').mockImplementation(() => {}) // Contact.tsx logs the failed write
  vi.spyOn(console, 'log').mockImplementation(() => {})   // leadsService's DEV "lead saved" line
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

const next = (user: User) => user.click(screen.getByRole('button', { name: /^next$/i }))
const submitButton = () => screen.getByRole('button', { name: /submit rfq/i })

async function completeSteps1to3(user: User) {
  await user.click(screen.getByRole('button', { name: 'Select Fertilizers' }))
  await next(user)
  await user.type(await screen.findByLabelText(/est\. volume/i), '500 MT')
  await user.type(screen.getByLabelText(/destination port/i), 'Aqaba, Jordan')
  await user.selectOptions(screen.getByLabelText(/incoterm/i), 'CIF')
  await next(user)
  await user.click(await screen.findByRole('button', { name: /standard/i }))
  await user.click(screen.getByRole('button', { name: /letter of credit/i }))
  await next(user)
  await screen.findByLabelText(/full name/i)
}

async function fillContactDetails(user: User, email = 'buyer@example.com') {
  await user.type(screen.getByLabelText(/full name/i), 'Ahmed Al-Rashidi')
  await user.type(screen.getByLabelText(/^email/i), email)
  await user.type(screen.getByLabelText(/phone/i), '+962799000000')
}

// Multi-step userEvent flows: ~1 s locally, so allow headroom on slow CI runners.
describe('Contact RFQ wizard — validation', { timeout: 15_000 }, () => {
  it('requires a product category before leaving step 1', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Contact />)

    await next(user)

    expect(await screen.findByRole('alert')).toHaveTextContent('Please select a product category')
    expect(screen.getByText(/step 1\/4/i)).toBeInTheDocument()
  })

  it('moves focus to the first invalid field when step 2 validation fails', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Contact />)
    await user.click(screen.getByRole('button', { name: 'Select Fertilizers' }))
    await next(user)

    await next(user)

    const volume = await screen.findByLabelText(/est\. volume/i)
    expect(await screen.findByText('Volume estimate is required')).toBeInTheDocument()
    expect(volume).toHaveFocus()
  })

  it('requires volume and destination on step 2, and clears an error once the field is filled', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Contact />)
    await user.click(screen.getByRole('button', { name: 'Select Fertilizers' }))
    await next(user)
    const volume = await screen.findByLabelText(/est\. volume/i)

    await next(user)

    expect(await screen.findByText('Volume estimate is required')).toBeInTheDocument()
    expect(screen.getByText('Destination is required')).toBeInTheDocument()
    expect(volume).toHaveAttribute('aria-invalid', 'true')

    await user.type(volume, '500 MT')
    expect(screen.queryByText('Volume estimate is required')).not.toBeInTheDocument()
    expect(volume).toHaveAttribute('aria-invalid', 'false')
    expect(screen.getByText('Destination is required')).toBeInTheDocument()
  })

  it('requires a delivery timeline and payment method on step 3', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Contact />)
    await user.click(screen.getByRole('button', { name: 'Select Fertilizers' }))
    await next(user)
    await user.type(await screen.findByLabelText(/est\. volume/i), '500 MT')
    await user.type(screen.getByLabelText(/destination port/i), 'Aqaba')
    await next(user)
    await screen.findByRole('button', { name: /standard/i })

    await next(user)

    expect(await screen.findByText('Please select a delivery timeline')).toBeInTheDocument()
    expect(screen.getByText('Please select a payment method')).toBeInTheDocument()
  })

  it('flags every empty required contact field on submit and never calls Firestore', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Contact />)
    await completeSteps1to3(user)

    await user.click(submitButton())

    expect(await screen.findByText('Name must be at least 2 characters')).toBeInTheDocument()
    expect(screen.getByText('Please enter a valid email')).toBeInTheDocument()
    expect(screen.getByText('A valid phone or WhatsApp number is required.')).toBeInTheDocument()
    expect(mockAddDoc).not.toHaveBeenCalled()
  })

  it.each(['not-an-email', 'buyer@', 'buyer@example', 'buyer @example.com'])(
    'rejects the invalid email %j',
    async (email) => {
      const user = userEvent.setup()
      renderWithProviders(<Contact />)
      await completeSteps1to3(user)
      await fillContactDetails(user, email)

      await user.click(submitButton())

      expect(await screen.findByText('Please enter a valid email')).toBeInTheDocument()
      expect(screen.getByLabelText(/^email/i)).toHaveAttribute('aria-invalid', 'true')
      expect(screen.queryByText('Name must be at least 2 characters')).not.toBeInTheDocument()
      expect(mockAddDoc).not.toHaveBeenCalled()
    },
  )
})

describe('Contact RFQ wizard — submission', { timeout: 15_000 }, () => {
  it('shows the success state and writes the mapped lead to Firestore', async () => {
    mockAddDoc.mockResolvedValueOnce({ id: 'lead-ok' })
    const user = userEvent.setup()
    renderWithProviders(<Contact />)
    await completeSteps1to3(user)
    await fillContactDetails(user)

    await user.click(submitButton())

    const status = await screen.findByRole('status')
    expect(status).toHaveTextContent('RFQ Transmitted')
    expect(mockAddDoc).toHaveBeenCalledTimes(1)
    expect(mockAddDoc.mock.calls[0][1]).toMatchObject({
      source: 'contact_form',
      product: 'fertilizers',
      quantity: '500 MT',
      destination: 'Aqaba, Jordan',
      incoterms: 'CIF',
      timeline: 'standard',
      payment_notes: 'lc',
      full_name: 'Ahmed Al-Rashidi',
      email: 'buyer@example.com',
      phone_whatsapp: '+962799000000',
    })
  })

  it('disables the submit button while the write is in flight', async () => {
    let resolveWrite: (v: { id: string }) => void = () => {}
    mockAddDoc.mockReturnValueOnce(new Promise((r) => { resolveWrite = r }))
    const user = userEvent.setup()
    renderWithProviders(<Contact />)
    await completeSteps1to3(user)
    await fillContactDetails(user)
    const button = submitButton()

    await user.click(button)

    await waitFor(() => expect(button).toBeDisabled())
    expect(button).not.toHaveTextContent(/submit rfq/i) // spinner replaces the label
    await user.click(button) // a second click while pending is a no-op
    await waitFor(() => expect(mockAddDoc).toHaveBeenCalledTimes(1))

    resolveWrite({ id: 'lead-slow' })
    expect(await screen.findByRole('status')).toHaveTextContent('RFQ Transmitted')
    expect(mockAddDoc).toHaveBeenCalledTimes(1)
  })

  it('shows a dismissible error banner when Firestore rejects, and keeps the entered data', async () => {
    mockAddDoc.mockRejectedValueOnce(new Error('permission-denied'))
    const user = userEvent.setup()
    renderWithProviders(<Contact />)
    await completeSteps1to3(user)
    await fillContactDetails(user)

    await user.click(submitButton())

    const banner = await screen.findByText(/submission failed/i)
    expect(banner.closest('[role="alert"]')).not.toBeNull()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(submitButton()).toBeEnabled()
    expect(screen.getByLabelText(/full name/i)).toHaveValue('Ahmed Al-Rashidi')

    await user.click(screen.getByRole('button', { name: /dismiss error/i }))
    await waitFor(() => expect(screen.queryByText(/submission failed/i)).not.toBeInTheDocument())
  })

  it('blocks a second RFQ inside the 30 s cooldown, then accepts it once the window passes', async () => {
    mockAddDoc.mockResolvedValue({ id: 'lead-1' })
    const user = userEvent.setup()
    renderWithProviders(<Contact />)
    await completeSteps1to3(user)
    await fillContactDetails(user)
    await user.click(submitButton())
    await screen.findByRole('status')

    // Start a new RFQ 10 s later — still inside the cooldown.
    await user.click(screen.getByRole('button', { name: /submit new rfq/i }))
    vi.setSystemTime(Date.now() + 10_000)
    await completeSteps1to3(user)
    await fillContactDetails(user)
    await user.click(submitButton())

    expect(await screen.findByText(/submission failed/i)).toBeInTheDocument()
    expect(mockAddDoc).toHaveBeenCalledTimes(1)

    // Past the 30 s window the same, already-filled RFQ goes through.
    vi.setSystemTime(Date.now() + 25_000)
    await user.click(submitButton())
    expect(await screen.findByRole('status')).toHaveTextContent('RFQ Transmitted')
    expect(mockAddDoc).toHaveBeenCalledTimes(2)
  })
})
