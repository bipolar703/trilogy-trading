/**
 * BlogCategoryFilter's one real piece of logic: hide categories with zero
 * posts so the filter never offers a dead end. Also covers the click ->
 * onChange contract via userEvent, matching the real interaction path.
 */
import { describe, it, expect, vi } from 'vitest'
import userEvent from '@testing-library/user-event'
import BlogCategoryFilter from '@/components/blog/BlogCategoryFilter'
import { renderWithProviders, screen } from '@/test/test-utils'
import type { BlogCategory } from '@/types/blog'

const zeroCounts: Record<BlogCategory, number> = {
  'market-insights': 0,
  'trade-finance': 0,
  'logistics': 0,
  'commodities': 0,
  'mena-markets': 0,
}

describe('BlogCategoryFilter', () => {
  it('only renders categories that have at least one post, plus All', () => {
    renderWithProviders(
      <BlogCategoryFilter
        active="all"
        onChange={() => {}}
        counts={{ ...zeroCounts, commodities: 3, logistics: 1 }}
        total={4}
      />
    )

    expect(screen.getAllByRole('button')).toHaveLength(3) // All, Commodities, Logistics
    expect(screen.getByRole('button', { name: /commodities/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /logistics/i })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /trade finance/i })).not.toBeInTheDocument()
  })

  it('calls onChange with the category value when a pill is clicked', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    renderWithProviders(
      <BlogCategoryFilter
        active="all"
        onChange={onChange}
        counts={{ ...zeroCounts, commodities: 3 }}
        total={3}
      />
    )

    await user.click(screen.getByRole('button', { name: /commodities/i }))
    expect(onChange).toHaveBeenCalledWith('commodities')
  })

  it('marks the active pill with aria-pressed for assistive tech', () => {
    renderWithProviders(
      <BlogCategoryFilter
        active="commodities"
        onChange={() => {}}
        counts={{ ...zeroCounts, commodities: 3 }}
        total={3}
      />
    )

    expect(screen.getByRole('button', { name: /commodities/i })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: /^all/i })).toHaveAttribute('aria-pressed', 'false')
  })
})
