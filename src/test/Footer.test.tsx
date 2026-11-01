/**
 * Footer's newsletter form (the only real interactive/async logic in the
 * component) plus a regression test for the missing-commodities bug fixed
 * this session — the commodities column listed 6 of 8 products.
 *
 * firebase/firestore/lite and @/lib/firebase are mocked at the module boundary:
 * this is the network/SDK edge, not an implementation detail — Footer
 * dynamically imports both inside handleSubscribe.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import userEvent from '@testing-library/user-event'
import Footer from '@/components/Footer'
import { renderWithProviders, screen } from '@/test/test-utils'

const addDocMock = vi.fn()

vi.mock('firebase/firestore/lite', () => ({
  getFirestore: vi.fn(() => ({})),
  collection: vi.fn((_db, name) => name),
  addDoc: (...args: unknown[]) => addDocMock(...args),
  serverTimestamp: () => 'mock-timestamp',
}))

vi.mock('@/lib/firebase', () => ({
  app: {},
  initAppCheck: vi.fn(),
}))

beforeEach(() => {
  addDocMock.mockReset()
  localStorage.clear()
})

describe('Footer', () => {
  it('lists all 8 commodities, not the 6 from before the silica/rock-phosphate fix', () => {
    renderWithProviders(<Footer />)
    const links = screen
      .getAllByRole('link')
      .filter((a) => a.getAttribute('href')?.startsWith('/products/'))
    expect(links).toHaveLength(8)
    expect(links.map((l) => l.getAttribute('href'))).toEqual(
      expect.arrayContaining(['/products/silica', '/products/rock-phosphate'])
    )
  })

  it('rejects an invalid email without touching Firestore', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Footer />)

    await user.type(screen.getByLabelText(/email address for market/i), 'not-an-email')
    await user.click(screen.getByRole('button', { name: /subscribe to market/i }))

    expect(await screen.findByText(/valid email/i)).toBeInTheDocument()
    expect(addDocMock).not.toHaveBeenCalled()
  })

  it('subscribes with a valid email and shows the subscribed state', async () => {
    addDocMock.mockResolvedValue({ id: 'doc-1' })
    const user = userEvent.setup()
    renderWithProviders(<Footer />)

    await user.type(screen.getByLabelText(/email address for market/i), 'buyer@example.com')
    await user.click(screen.getByRole('button', { name: /subscribe to market/i }))

    expect(await screen.findByText(/^subscribed$/i)).toBeInTheDocument()
    expect(addDocMock).toHaveBeenCalledWith('newsletter', {
      email: 'buyer@example.com',
      subscribedAt: 'mock-timestamp',
    })
    expect(localStorage.getItem('trilogy_newsletter_email')).toBe('buyer@example.com')
  })

  it('shows an error message when the Firestore write fails, instead of silently doing nothing', async () => {
    addDocMock.mockRejectedValue(new Error('network down'))
    // Footer deliberately console.errors on this path — expected, not a leak.
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup()
    renderWithProviders(<Footer />)

    await user.type(screen.getByLabelText(/email address for market/i), 'buyer@example.com')
    await user.click(screen.getByRole('button', { name: /subscribe to market/i }))

    try {
      expect(await screen.findByText(/could not subscribe/i)).toBeInTheDocument()
      expect(screen.queryByText(/^subscribed$/i)).not.toBeInTheDocument()
    } finally {
      errorSpy.mockRestore()
    }
  })

  it('labels the three footer navigation landmarks distinctly for screen readers', () => {
    renderWithProviders(<Footer />)
    const navs = screen.getAllByRole('navigation').map((n) => n.getAttribute('aria-label'))
    expect(navs).toEqual(expect.arrayContaining(['Commodities', 'Services', 'Site navigation']))
  })
})
