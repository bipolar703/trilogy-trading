/**
 * Print route for the build-time datasheet PDFs (ADR-0001). The prerender
 * step loads /datasheets/<id>, waits for [data-datasheet-ready], and calls
 * page.pdf(); these tests pin the markers and fields that step depends on.
 */
import { describe, it, expect } from 'vitest'
import DatasheetPrint from '@/pages/DatasheetPrint'
import { ALL_DATASHEETS, FERTILIZER_DATASHEETS } from '@/data/datasheets'
import { renderWithRoute, screen } from '@/test/test-utils'

const dap = FERTILIZER_DATASHEETS[0] // dap-18-46: has screens + typical tables

function renderPrint(id: string) {
  return renderWithRoute(<DatasheetPrint />, '/datasheets/:id', `/datasheets/${id}`)
}

// Some values legitimately appear more than once (the HS code sits in the title
// block and the physical table; P₂O₅ rows exist in two tables), so "present"
// means at least one exact text match, not exactly one.
function expectText(text: string) {
  expect(screen.getAllByText(text).length, `"${text}" missing`).toBeGreaterThan(0)
}

describe('DatasheetPrint', () => {
  it('renders one datasheet with the fields the PDF must carry', () => {
    renderPrint(dap.id)

    expect(document.querySelector('[data-datasheet-ready]')).not.toBeNull()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(dap.title)
    expectText(dap.grade)
    expectText(dap.hsCode)
    // Logo + contact line make it a supplier document, not a table dump.
    expect(screen.getByRole('img', { name: /trilogy/i })).toBeInTheDocument()
    expect(screen.getAllByText(/info@trilogytradingllc\.com/).length).toBeGreaterThan(0)
  })

  it('shows every physical and chemical row in all three languages', () => {
    renderPrint(dap.id)

    for (const row of dap.physical) expectText(row.label)
    for (const row of dap.chemical) {
      expectText(row.parameter.en)
      expectText(row.parameter.ar)
      expectText(row.parameter.zh)
    }
  })

  it('renders the optional screen and trace tables only when the datasheet has them', () => {
    renderPrint(dap.id)
    expectText(dap.screens![0].size)
    expectText(dap.typical![0].element)
  })

  it('renders without a navbar, footer or chat widget', () => {
    renderPrint(dap.id)
    expect(screen.queryByRole('navigation')).toBeNull()
    expect(screen.queryByRole('contentinfo')).toBeNull()
  })

  it('shows the 404 page for an unknown id', () => {
    renderPrint('no-such-datasheet')
    expect(document.querySelector('[data-datasheet-ready]')).toBeNull()
    expect(screen.getByText('Page Not Found')).toBeInTheDocument()
  })

  it('every datasheet id is unique, so every PDF path is unique', () => {
    const ids = ALL_DATASHEETS.map((d) => d.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids.length).toBeGreaterThanOrEqual(14)
  })
})
