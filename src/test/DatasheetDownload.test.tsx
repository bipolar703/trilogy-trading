/**
 * Download PDF button + datasheet request form + 30-day gate (ADR-0001, #27).
 * The lead service and analytics are mocked at their module boundary; the
 * gate is real localStorage.
 */
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest'
import userEvent from '@testing-library/user-event'

const { mockSave, mockTrack } = vi.hoisted(() => ({
  mockSave: vi.fn(),
  mockTrack: vi.fn(),
}))

vi.mock('@/services/leadsService', () => ({ saveDatasheetRequest: mockSave }))
vi.mock('@/lib/analytics', () => ({ trackEvent: mockTrack }))

import DatasheetDownload, { GATE_KEY, GATE_TTL_MS } from '@/components/DatasheetDownload'
import { FERTILIZER_DATASHEETS } from '@/data/datasheets'
import { renderWithProviders, screen, waitFor, withArabic } from '@/test/test-utils'

const ds = FERTILIZER_DATASHEETS[0] // dap-18-46
const PDF = `/datasheets/${ds.id}.pdf`

describe('DatasheetDownload', () => {
  let open: ReturnType<typeof vi.fn>

  beforeEach(() => {
    vi.resetAllMocks()
    mockSave.mockResolvedValue('lead0123456789abcdef')
    localStorage.clear()
    open = vi.fn()
    vi.stubGlobal('open', open)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  async function fillAndSubmit(user: ReturnType<typeof userEvent.setup>, email = 'lin@example.com') {
    await user.type(screen.getByLabelText(/full name/i), 'Lin Wei')
    await user.type(screen.getByLabelText(/company/i), 'Shandong Steel Imports')
    if (email) await user.type(screen.getByLabelText(/work email/i), email)
    await user.click(screen.getByRole('button', { name: /get the pdf/i }))
  }

  it('first click shows the request form and downloads nothing', async () => {
    const user = userEvent.setup()
    renderWithProviders(<DatasheetDownload datasheet={ds} />)

    await user.click(screen.getByRole('button', { name: /download pdf/i }))

    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(open).not.toHaveBeenCalled()
    expect(mockSave).not.toHaveBeenCalled()
  })

  it('blocks submit on a malformed email and on empty required fields', async () => {
    const user = userEvent.setup()
    renderWithProviders(<DatasheetDownload datasheet={ds} />)
    await user.click(screen.getByRole('button', { name: /download pdf/i }))

    await user.click(screen.getByRole('button', { name: /get the pdf/i }))
    expect(screen.getAllByRole('alert').length).toBe(3) // name, company, email

    await fillAndSubmit(user, 'not-an-email')
    expect(screen.getByText(/valid email/i)).toBeInTheDocument()
    expect(open).not.toHaveBeenCalled()
    expect(mockSave).not.toHaveBeenCalled()
    expect(localStorage.getItem(GATE_KEY)).toBeNull()
  })

  it('a valid submit opens the PDF, saves one datasheet request and remembers it', async () => {
    const user = userEvent.setup()
    renderWithProviders(<DatasheetDownload datasheet={ds} />)
    await user.click(screen.getByRole('button', { name: /download pdf/i }))

    await fillAndSubmit(user)

    expect(open).toHaveBeenCalledWith(PDF, '_blank', 'noopener')
    expect(mockSave).toHaveBeenCalledTimes(1)
    expect(mockSave).toHaveBeenCalledWith(
      { name: 'Lin Wei', company: 'Shandong Steel Imports', email: 'lin@example.com', phone: '' },
      { id: ds.id, title: ds.title, grade: ds.grade },
    )
    expect(Number(localStorage.getItem(GATE_KEY))).toBeGreaterThan(0)
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('still opens the PDF when the save fails, and asks again next time', async () => {
    mockSave.mockResolvedValue(null)
    const user = userEvent.setup()
    renderWithProviders(<DatasheetDownload datasheet={ds} />)
    await user.click(screen.getByRole('button', { name: /download pdf/i }))

    await fillAndSubmit(user)

    expect(open).toHaveBeenCalledWith(PDF, '_blank', 'noopener')
    await waitFor(() => expect(localStorage.getItem(GATE_KEY)).toBeNull())
    expect(mockTrack).toHaveBeenCalledWith('lead_save_failed', { source: 'datasheet', datasheet_id: ds.id })
  })

  it('a repeat download within 30 days opens the PDF directly: no form, no lead', async () => {
    localStorage.setItem(GATE_KEY, String(Date.now() - GATE_TTL_MS + 60_000))
    const user = userEvent.setup()
    renderWithProviders(<DatasheetDownload datasheet={ds} />)

    await user.click(screen.getByRole('button', { name: /download pdf/i }))

    expect(open).toHaveBeenCalledWith(PDF, '_blank', 'noopener')
    expect(mockTrack).toHaveBeenCalledWith('datasheet_download', { datasheet_id: ds.id })
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(mockSave).not.toHaveBeenCalled()
  })

  it('shows the form again once the request is older than 30 days', async () => {
    localStorage.setItem(GATE_KEY, String(Date.now() - GATE_TTL_MS - 60_000))
    const user = userEvent.setup()
    renderWithProviders(<DatasheetDownload datasheet={ds} />)

    await user.click(screen.getByRole('button', { name: /download pdf/i }))

    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(open).not.toHaveBeenCalled()
  })

  it('can be dismissed without downloading, by the close button or Escape', async () => {
    const user = userEvent.setup()
    renderWithProviders(<DatasheetDownload datasheet={ds} />)

    await user.click(screen.getByRole('button', { name: /download pdf/i }))
    await user.click(screen.getByRole('button', { name: /close/i }))
    expect(screen.queryByRole('dialog')).toBeNull()

    await user.click(screen.getByRole('button', { name: /download pdf/i }))
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(open).not.toHaveBeenCalled()
  })

  it('moves focus into the form, keeps Tab inside it, and returns focus on close', async () => {
    const user = userEvent.setup()
    renderWithProviders(<DatasheetDownload datasheet={ds} />)
    const trigger = screen.getByRole('button', { name: /download pdf/i })

    await user.click(trigger)
    expect(screen.getByLabelText(/full name/i)).toHaveFocus()

    await user.tab({ shift: true }) // close button sits before the name field
    expect(screen.getByRole('button', { name: /close/i })).toHaveFocus()
    await user.tab({ shift: true }) // back from the first control wraps to the last
    expect(screen.getByRole('button', { name: /get the pdf/i })).toHaveFocus()
    await user.tab() // forward from the last wraps to the first
    expect(screen.getByRole('button', { name: /close/i })).toHaveFocus()

    await user.keyboard('{Escape}')
    expect(trigger).toHaveFocus()
  })

  it('renders the button and form in Arabic, right to left', async () => {
    const user = userEvent.setup()
    renderWithProviders(<DatasheetDownload datasheet={ds} />)

    await withArabic(async () => {
      await user.click(screen.getByRole('button', { name: 'تحميل PDF' }))
      expect(screen.getByRole('dialog')).toHaveAttribute('dir', 'rtl')
      expect(screen.getByLabelText(/الاسم الكامل/)).toBeInTheDocument()
    })
  })
})
