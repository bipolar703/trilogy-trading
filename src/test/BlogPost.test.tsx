/**
 * BlogPost.tsx regression coverage. The prerender-matching test locks down
 * the exact production bug fixed this session: the article page never read
 * window.__PRERENDER_BLOG_POSTS__, so every static snapshot shipped as
 * "Article not found" — which is what search engines and answer engines
 * indexed. If that regresses, this test catches it before a deploy does.
 */
import { describe, it, expect, vi, afterEach } from 'vitest'
import userEvent from '@testing-library/user-event'
import BlogPost from '@/pages/BlogPost'
import { renderWithRoute, screen, within } from '@/test/test-utils'

type RawPost = Record<string, unknown>

function setPrerenderedPosts(posts: RawPost[]) {
  ;(globalThis as unknown as Record<string, unknown>).__PRERENDER_BLOG_POSTS__ = posts
}

function renderAt(slug: string) {
  return renderWithRoute(<BlogPost />, '/blog/:slug', `/blog/${slug}`)
}

const fullPost: RawPost = {
  id: 'p1',
  slug: 'urea-market-outlook',
  title: 'Urea Market Outlook',
  titleAr: 'آفاق سوق اليوريا',
  excerpt: 'Granular urea held a premium this quarter.',
  body: '<p>Granular urea held a premium.</p><h2>Why?</h2><p>Freight tightened.</p><table><thead><tr><th>Spec</th><th>Value</th></tr></thead><tbody><tr><td>N</td><td>46%</td></tr></tbody></table>',
  bodyAr: '<p>حافظت اليوريا المحبّبة على علاوتها.</p>',
  category: 'commodities',
  tags: ['urea'],
  publishedAt: '2026-08-14T09:00:00.000Z',
  readTime: 7,
  featured: false,
  faq: [{ q: 'What is the minimum nitrogen content?', a: '46.0% minimum.' }],
}

afterEach(() => {
  delete (globalThis as unknown as Record<string, unknown>).__PRERENDER_BLOG_POSTS__
})

describe('BlogPost page', () => {
  it('renders the matching prerendered post instead of "Article not found"', async () => {
    setPrerenderedPosts([fullPost])
    renderAt('urea-market-outlook')

    expect(await screen.findByRole('heading', { name: 'Urea Market Outlook', level: 1 })).toBeInTheDocument()
    expect(screen.queryByText(/article not found/i)).not.toBeInTheDocument()
  })

  it('shows the not-found state for a slug with no matching post', async () => {
    setPrerenderedPosts([fullPost])
    renderAt('does-not-exist')

    expect(await screen.findByText(/article not found/i)).toBeInTheDocument()
  })

  it('renders a table from the sanitized body instead of stripping it', async () => {
    setPrerenderedPosts([fullPost])
    renderAt('urea-market-outlook')
    await screen.findByRole('heading', { name: 'Urea Market Outlook', level: 1 })

    const table = document.querySelector('article table')
    expect(table).not.toBeNull()
    expect(within(table as HTMLElement).getByText('46%')).toBeInTheDocument()
  })

  it('renders the FAQ section from post.faq', async () => {
    setPrerenderedPosts([fullPost])
    renderAt('urea-market-outlook')
    await screen.findByRole('heading', { name: 'Urea Market Outlook', level: 1 })

    expect(screen.getByText('What is the minimum nitrogen content?')).toBeInTheDocument()
    expect(screen.getByText('46.0% minimum.')).toBeInTheDocument()
  })

  it('keeps "</script>" in post fields from closing the JSON-LD blocks', async () => {
    // The prerender writes script text verbatim into static HTML, so a raw
    // "</" here would end the block and run the rest in every visitor's page.
    const payload = '</script><script>window.__x=1</script>'
    setPrerenderedPosts([{ ...fullPost, title: `Urea ${payload}`, faq: [{ q: payload, a: payload }] }])
    renderAt('urea-market-outlook')
    await screen.findByRole('heading', { level: 1 })

    const blocks = [...document.head.querySelectorAll('script[data-article-schema]')]
    expect(blocks.length).toBeGreaterThanOrEqual(3)
    for (const block of blocks) {
      expect(block.textContent).not.toContain('</')
      expect(JSON.stringify(JSON.parse(block.textContent ?? ''))).toContain(payload)
    }
  })

  it('flips the share button label to "Link copied" after a successful copy', async () => {
    // jsdom has no clipboard API at all — stub it for this one interaction.
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn().mockResolvedValue(undefined) },
      configurable: true,
    })

    setPrerenderedPosts([fullPost])
    const user = userEvent.setup()
    renderAt('urea-market-outlook')
    await screen.findByRole('heading', { name: 'Urea Market Outlook', level: 1 })

    await user.click(screen.getByRole('button', { name: /copy link/i }))
    expect(await screen.findByRole('button', { name: /link copied/i })).toBeInTheDocument()
  })
})
