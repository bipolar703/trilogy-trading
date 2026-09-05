/**
 * QuickQuoteWidget: minimal quantity+incoterm+contact form on product pages.
 * Reuses saveContactLead() from leadsService — mocked at that module boundary
 * (not firebase/firestore) since the widget never touches Firestore directly.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import userEvent from '@testing-library/user-event'
import QuickQuoteWidget from '@/components/product/QuickQuoteWidget'
import { renderWithProviders, screen } from '@/test/test-utils'

const saveContactLeadMock = vi.fn()

vi.mock('@/services/leadsService', () => ({
  saveContactLead: (...args: unknown[]) => saveContactLeadMock(...args),
}))

beforeEach(() => {
  saveContactLeadMock.mockReset()
})

const props = { productId: 'fertilizers', title: 'Fertilizers', incoterms: ['FOB', 'CIF', 'CFR'] }

describe('QuickQuoteWidget', () => {
  it('blocks submit and shows errors when required fields are empty', async () => {
    const user = userEvent.setup()
    renderWithProviders(<QuickQuoteWidget {...props} />)

    await user.click(screen.getByRole('button', { name: /request quote/i }))

    expect(saveContactLeadMock).not.toHaveBeenCalled()
    expect(await screen.findAllByText(/required/i)).not.toHaveLength(0)
  })

  it('rejects an unparseable contact value without calling the service', async () => {
    const user = userEvent.setup()
    renderWithProviders(<QuickQuoteWidget {...props} />)

    await user.type(screen.getByLabelText(/quantity/i), '500')
    await user.selectOptions(screen.getByLabelText(/incoterm/i), 'FOB')
    await user.type(screen.getByLabelText(/whatsapp or email/i), 'nope')
    await user.click(screen.getByRole('button', { name: /request quote/i }))

    expect(await screen.findByText(/valid phone or email/i)).toBeInTheDocument()
    expect(saveContactLeadMock).not.toHaveBeenCalled()
  })

  it('submits a valid quick quote with an email contact', async () => {
    saveContactLeadMock.mockResolvedValue('lead-1')
    const user = userEvent.setup()
    renderWithProviders(<QuickQuoteWidget {...props} />)

    await user.type(screen.getByLabelText(/quantity/i), '500')
    await user.selectOptions(screen.getByLabelText(/incoterm/i), 'CIF')
    await user.type(screen.getByLabelText(/whatsapp or email/i), 'buyer@example.com')
    await user.click(screen.getByRole('button', { name: /request quote/i }))

    expect(await screen.findByText(/request received/i)).toBeInTheDocument()
    expect(saveContactLeadMock).toHaveBeenCalledTimes(1)
    expect(saveContactLeadMock).toHaveBeenCalledWith(
      expect.objectContaining({
        product: 'fertilizers',
        volume: '500 MT',
        incoterm: 'CIF',
        email: 'buyer@example.com',
        phone: '',
      })
    )
  })

  it('submits a valid quick quote with a phone contact', async () => {
    saveContactLeadMock.mockResolvedValue('lead-2')
    const user = userEvent.setup()
    renderWithProviders(<QuickQuoteWidget {...props} />)

    await user.type(screen.getByLabelText(/quantity/i), '1000')
    await user.selectOptions(screen.getByLabelText(/incoterm/i), 'FOB')
    await user.type(screen.getByLabelText(/whatsapp or email/i), '+962791234567')
    await user.click(screen.getByRole('button', { name: /request quote/i }))

    expect(await screen.findByText(/request received/i)).toBeInTheDocument()
    expect(saveContactLeadMock).toHaveBeenCalledWith(
      expect.objectContaining({ phone: '+962791234567', email: '' })
    )
  })

  it('shows a retry state when the save fails', async () => {
    saveContactLeadMock.mockResolvedValue(null)
    const user = userEvent.setup()
    renderWithProviders(<QuickQuoteWidget {...props} />)

    await user.type(screen.getByLabelText(/quantity/i), '500')
    await user.selectOptions(screen.getByLabelText(/incoterm/i), 'FOB')
    await user.type(screen.getByLabelText(/whatsapp or email/i), 'buyer@example.com')
    await user.click(screen.getByRole('button', { name: /request quote/i }))

    expect(await screen.findByText(/couldn.t send/i)).toBeInTheDocument()
    expect(screen.queryByText(/request received/i)).not.toBeInTheDocument()
  })
})
