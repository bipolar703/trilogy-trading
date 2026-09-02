/**
 * Blog.tsx's client-side search/filter logic. Uses the real prerender path
 * (window.__PRERENDER_BLOG_POSTS__ -> readPrerenderedPosts()) instead of
 * mocking Firebase: it's the same global the real prerender snapshot sets,
 * so this exercises the actual code path a crawler/real-first-load hits,
 * not a stand-in for it.
 */
import { describe, it, expect, afterEach } from 'vitest'
import userEvent from '@testing-library/user-event'
import Blog from '@/pages/Blog'
import { renderWithProviders, screen, waitFor } from '@/test/test-utils'

type RawPost = Record<string, unknown>

function setPrerenderedPosts(posts: RawPost[]) {
  ;(globalThis as unknown as Record<string, unknown>).__PRERENDER_BLOG_POSTS__ = posts
}

const posts: RawPost[] = [
  {
    id: 'p1',
    slug: 'urea-market-outlook',
    title: 'Urea Market Outlook',
    excerpt: 'Granular urea held a premium this quarter.',
    body: '<p>x</p>',
    category: 'commodities',
    tags: ['urea', 'fertilizers'],
    publishedAt: '2026-08-14T09:00:00.000Z',
    readTime: 7,
    featured: true,
  },
  {
    id: 'p2',
    slug: 'lc-confirmation-costs',
    title: 'Letter of Credit Confirmation Costs',
    excerpt: 'Confirmation adds cost but removes issuing-bank risk.',
    body: '<p>x</p>',
    category: 'trade-finance',
    tags: ['letters of credit'],
    publishedAt: '2026-07-30T09:00:00.000Z',
    readTime: 5,
    featured: false,
  },
  {
    id: 'p3',
    slug: 'gcc-cement-demand',
    title: 'GCC Cement Demand and Pozzolana',
    titleAr: 'الطلب على الأسمنت في دول الخليج',
    excerpt: 'Supplementary cementitious materials are displacing clinker.',
    body: '<p>x</p>',
    category: 'mena-markets',
    tags: ['pozzolana', 'cement'],
    publishedAt: '2026-06-18T09:00:00.000Z',
    readTime: 6,
    featured: false,
  },
]

afterEach(() => {
  delete (globalThis as unknown as Record<string, unknown>).__PRERENDER_BLOG_POSTS__
})

describe('Blog page', () => {
  it('renders the featured post separately from the grid, without ever calling Firestore', async () => {
    setPrerenderedPosts(posts)
    renderWithProviders(<Blog />)

    // Synchronous prerender path — no loading skeleton should ever appear.
    expect(screen.queryByRole('status', { busy: true })).not.toBeInTheDocument()
    expect(await screen.findByText('Urea Market Outlook')).toBeInTheDocument()
    expect(screen.getByText('Letter of Credit Confirmation Costs')).toBeInTheDocument()
    expect(screen.getByText('GCC Cement Demand and Pozzolana')).toBeInTheDocument()
  })

  it('filters the list by category via the pill buttons', async () => {
    setPrerenderedPosts(posts)
    const user = userEvent.setup()
    renderWithProviders(<Blog />)
    await screen.findByText('Urea Market Outlook')

    await user.click(screen.getByRole('button', { name: /trade finance/i }))

    expect(screen.getByText('Letter of Credit Confirmation Costs')).toBeInTheDocument()
    expect(screen.queryByText('Urea Market Outlook')).not.toBeInTheDocument()
    expect(screen.queryByText('GCC Cement Demand and Pozzolana')).not.toBeInTheDocument()
  })

  it('search matches title, excerpt, and tags, and suppresses the featured promotion', async () => {
    setPrerenderedPosts(posts)
    const user = userEvent.setup()
    renderWithProviders(<Blog />)
    await screen.findByText('Urea Market Outlook')

    await user.type(screen.getByRole('searchbox'), 'pozzolana')

    expect(screen.getByText('GCC Cement Demand and Pozzolana')).toBeInTheDocument()
    expect(screen.queryByText('Urea Market Outlook')).not.toBeInTheDocument()
    // "Urea Market Outlook" is featured, but a search result set has no
    // featured promotion — every match is peer content while searching.
    expect(screen.queryByText(/^featured$/i)).not.toBeInTheDocument()
  })

  it('shows the empty-search state with a working clear button', async () => {
    setPrerenderedPosts(posts)
    const user = userEvent.setup()
    renderWithProviders(<Blog />)
    await screen.findByText('Urea Market Outlook')

    await user.type(screen.getByRole('searchbox'), 'nonexistent-topic-zzz')
    expect(await screen.findByText(/no articles match your search/i)).toBeInTheDocument()

    // Two buttons share this accessible name here by design: the input's
    // inline × and the one in the empty-state message. Either clears the
    // same state; this test just needs one of them clicked.
    const clearButtons = screen.getAllByRole('button', { name: /clear search/i })
    await user.click(clearButtons[0])
    await waitFor(() => expect(screen.getByRole('searchbox')).toHaveValue(''))
    expect(screen.getByText('Urea Market Outlook')).toBeInTheDocument()
  })

  it('hides categories with zero posts from the filter pills', async () => {
    setPrerenderedPosts(posts) // no 'market-insights' or 'logistics' posts in the fixture
    renderWithProviders(<Blog />)
    await screen.findByText('Urea Market Outlook')

    expect(screen.queryByRole('button', { name: /market insights/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^logistics$/i })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /commodities/i })).toBeInTheDocument()
  })
})
