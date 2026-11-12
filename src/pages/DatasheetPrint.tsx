/**
 * Print layout for one datasheet — the page the build turns into
 * dist/datasheets/<id>.pdf (scripts/prerender.ts, ADR-0001).
 *
 * Rendered without the site chrome (App.tsx returns early for /datasheets/*),
 * on white, trilingual on one page, so the PDF reads as a supplier document.
 * [data-datasheet-ready] is the marker the prerender step waits for before
 * calling page.pdf(); keep it on the outermost element.
 */
import { useEffect } from 'react'
import { useParams } from 'react-router'
import { Helmet } from 'react-helmet-async'
import { findDatasheet, type Datasheet } from '@/data/datasheets'
import { SITE } from '@/data/siteData'
import NotFound from '@/pages/NotFound'

const SITE_URL = 'https://www.trilogytradingllc.com'

// Column headings carry all three languages, like the datasheet's own `type`.
const H = {
  parameter: 'Parameter · المعيار · 参数',
  value: 'Specification · المواصفة · 规格',
  physical: 'Physical Properties · الخصائص الفيزيائية · 物理性质',
  chemical: 'Chemical Analysis · التحليل الكيميائي · 化学分析',
  screens: 'Screen Analysis · التحليل الحبيبي · 筛分分析',
  typical: 'Typical Profile · القيم النموذجية · 典型值',
  trace: 'Trace Elements · العناصر النزرة · 微量元素',
  size: 'Particle Size · حجم الحبيبات · 粒径',
  element: 'Element · العنصر · 元素',
}

const th = 'text-left text-[10px] font-bold uppercase tracking-wider text-slate-500 py-1.5 pr-3 border-b border-slate-300'
const td = 'py-1.5 pr-3 text-[11.5px] text-slate-800 border-b border-slate-200 align-top'
// break-inside keeps a row on one page when the PDF paginates.
const tr = '[break-inside:avoid]'

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-6 [break-inside:avoid-page]">
      <h2 className="text-xs font-black uppercase tracking-[0.25em] text-[#8a6a14] border-l-2 border-[#d4af37] pl-2 mb-2">
        {title}
      </h2>
      {children}
    </section>
  )
}

function Sheet({ ds }: { ds: Datasheet }) {
  const date = new Date().toISOString().slice(0, 10)
  return (
    <div
      data-datasheet-ready
      dir="ltr"
      className="relative z-10 min-h-screen bg-white text-slate-900 font-sans"
    >
      <Helmet>
        <title>{`${ds.title} ${ds.grade} — Datasheet | Trilogy Trading`}</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="max-w-[190mm] mx-auto px-6 py-8">
        {/* Header */}
        <header className="flex items-start justify-between gap-6 pb-4 border-b-2 border-[#d4af37]">
          <img src="/logo-en.svg" alt={SITE.name} width={210} height={58} />
          <div className="text-right text-[10px] leading-relaxed text-slate-600">
            <div className="font-bold text-slate-800">{SITE.name}</div>
            <div>{SITE.address} · {SITE.email}</div>
            <div>{SITE.phones.join(' · ')}</div>
          </div>
        </header>

        {/* Title block */}
        <div className="mt-6 flex items-end justify-between gap-6">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#8a6a14]">Commercial Datasheet</div>
            <h1 className="mt-1 text-3xl font-black tracking-tight leading-none">{ds.title}</h1>
            <div className="mt-2 text-sm font-semibold text-slate-700">{ds.grade}</div>
            <div className="mt-0.5 text-xs text-slate-500">{ds.type}</div>
          </div>
          <dl className="text-[11px] text-right shrink-0">
            <dt className="text-slate-500 uppercase tracking-wider text-[9px]">HS Code</dt>
            <dd className="font-mono font-bold text-slate-800">{ds.hsCode}</dd>
            <dt className="mt-2 text-slate-500 uppercase tracking-wider text-[9px]">Source · المصدر · 来源</dt>
            <dd className="whitespace-pre-line text-slate-800 max-w-[70mm]">{ds.source}</dd>
          </dl>
        </div>

        {/* Description, three languages */}
        <div className="mt-5 grid grid-cols-1 gap-2 text-[11px] leading-relaxed text-slate-700">
          <p>{ds.description.en}</p>
          <p dir="rtl" className="text-right">{ds.description.ar}</p>
          <p lang="zh">{ds.description.zh}</p>
        </div>

        <Section title={H.physical}>
          <table className="w-full border-collapse">
            <tbody>
              {ds.physical.map((row) => (
                <tr key={row.label} className={tr}>
                  <td className={`${td} w-1/2 font-medium`}>{row.label}</td>
                  <td className={td}>{row.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>

        <Section title={H.chemical}>
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th className={th}>{H.parameter}</th>
                <th className={`${th} w-[32%]`}>{H.value}</th>
              </tr>
            </thead>
            <tbody>
              {ds.chemical.map((row) => (
                <tr key={row.parameter.en} className={tr}>
                  <td className={td}>
                    <div className="font-medium">{row.parameter.en}</div>
                    <div className="text-slate-500 text-[10.5px]">
                      <span dir="rtl">{row.parameter.ar}</span>
                      <span className="mx-1.5 text-slate-300">·</span>
                      <span lang="zh">{row.parameter.zh}</span>
                    </div>
                  </td>
                  <td className={`${td} font-mono`}>{row.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>

        {ds.screens && (
          <Section title={H.screens}>
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className={th}>{H.size}</th>
                  <th className={`${th} w-[32%]`}>{H.value}</th>
                </tr>
              </thead>
              <tbody>
                {ds.screens.map((row) => (
                  <tr key={row.size} className={tr}>
                    <td className={`${td} font-medium`}>{row.size}</td>
                    <td className={`${td} font-mono`}>{row.spec}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Section>
        )}

        {(['typical', 'trace'] as const).map((key) => {
          const rows = ds[key]
          if (!rows) return null
          return (
            <Section key={key} title={H[key]}>
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className={th}>{H.element}</th>
                    <th className={`${th} w-[32%]`}>{H.value}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.element} className={tr}>
                      <td className={`${td} font-medium`}>{row.element}</td>
                      <td className={`${td} font-mono`}>{row.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Section>
          )
        })}

        {/* Page footer. A div, not <footer>: this is not the site footer. */}
        <div className="mt-8 pt-3 border-t border-slate-300 flex items-center justify-between text-[9.5px] text-slate-500">
          <span>
            Typical values; a certificate of analysis accompanies each shipment. Generated {date} ·{' '}
            {SITE_URL}/products
          </span>
          <span>{SITE.email}</span>
        </div>
      </div>
    </div>
  )
}

export default function DatasheetPrint() {
  const { id = '' } = useParams()
  const ds = findDatasheet(id)

  // The app shell paints the body navy; a PDF page must be white edge to edge.
  useEffect(() => {
    if (!ds) return
    const prev = document.body.style.background
    document.body.style.background = '#ffffff'
    return () => { document.body.style.background = prev }
  }, [ds])

  if (!ds) return <NotFound />
  return <Sheet ds={ds} />
}
