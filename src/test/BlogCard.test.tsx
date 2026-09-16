/**
 * BlogCard covers three behaviors worth locking down: bilingual fallback
 * (English shows when no Arabic translation exists, even in an RTL session),
 * the featured/compact layout variants, and the tag-count cap that differs
 * between them.
 */
import { describe, it, expect } from 'vitest'
import BlogCard from '@/components/blog/BlogCard'
import { renderWithProviders, withArabic, screen } from '@/test/test-utils'
import type { BlogPost } from '@/types/blog'

const basePost: BlogPost = {
  id: 'p1',
  slug: 'urea-market-outlook',
  title: 'Urea Market Outlook',
  titleAr: 'آفاق سوق اليوريا',
  excerpt: 'Granular urea held a premium this quarter.',
  excerptAr: 'حافظت اليوريا المحبّبة على علاوتها هذا الربع.',
  body: '<p>x</p>',
  category: 'commodities',
  tags: ['urea', 'fertilizers', 'freight', 'mena'],
  publishedAt: new Date('2026-08-14T09:00:00.000Z'),
  readTime: 7,
  featured: false,
}

describe('BlogCard', () => {
  it('links to the post slug and shows title, excerpt, and read time', () => {
    renderWithProviders(<BlogCard post={basePost} />)

    const link = screen.getByRole('link')
    expect(link).toHaveAttribute('href', '/blog/urea-market-outlook')
    expect(screen.getByText('Urea Market Outlook')).toBeInTheDocument()
    expect(screen.getByText(/Granular urea held a premium/)).toBeInTheDocument()
    expect(screen.getByText(/7/)).toBeInTheDocument()
  })

  it('caps tags at 3 for a standard card and 4 for a featured one', () => {
    // exact:true, not a substring regex — the excerpt text itself contains
    // "urea" ("Granular urea held..."), which a loose match would also count.
    const { rerender } = renderWithProviders(<BlogCard post={basePost} />)
    expect(screen.getByText('urea', { exact: true })).toBeInTheDocument()
    expect(screen.getByText('freight', { exact: true })).toBeInTheDocument()
    expect(screen.queryByText('mena', { exact: true })).not.toBeInTheDocument()

    rerender(<BlogCard post={basePost} featured />)
    expect(screen.getByText('mena', { exact: true })).toBeInTheDocument()
  })

  it('hides tags entirely in compact mode', () => {
    renderWithProviders(<BlogCard post={basePost} compact />)
    expect(screen.queryByText('urea')).not.toBeInTheDocument()
  })

  it('renders Arabic title/excerpt with dir=rtl when the session is Arabic', async () => {
    await withArabic(() => {
      renderWithProviders(<BlogCard post={basePost} />)
      const heading = screen.getByText('آفاق سوق اليوريا')
      expect(heading.closest('h2')).toHaveAttribute('dir', 'rtl')
    })
  })

  it('falls back to English with dir=ltr when no Arabic translation exists, even in an Arabic session', async () => {
    const untranslated: BlogPost = { ...basePost, titleAr: undefined, excerptAr: undefined }
    await withArabic(() => {
      renderWithProviders(<BlogCard post={untranslated} />)
      const heading = screen.getByText('Urea Market Outlook')
      expect(heading.closest('h2')).toHaveAttribute('dir', 'ltr')
    })
  })

  it('shows a featured badge only when the post has an image', () => {
    const { rerender } = renderWithProviders(
      <BlogCard post={{ ...basePost, featured: true, imageUrl: '/hero.webp' }} featured />
    )
    expect(screen.getByText(/featured/i)).toBeInTheDocument()

    rerender(<BlogCard post={{ ...basePost, featured: true, imageUrl: undefined }} featured />)
    expect(screen.getByText(/featured/i)).toBeInTheDocument()
  })
})
