import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { m, AnimatePresence } from 'framer-motion'
import { ArrowRight, CheckCircle, ChevronDown } from 'lucide-react'
import SEO from '@/components/SEO'

export interface LandingSpec {
  label: string
  value: string
}

export interface LandingFAQ {
  question: string
  answer: string
}

export interface LandingStep {
  number: string
  title: string
  desc: string
}

export interface LandingPageProps {
  seo: {
    title: string
    description: string
    keywords: string[]
    path: string
  }
  eyebrow: string
  h1: string
  h1Gold: string
  subtitle: string
  badges: string[]
  specs: LandingSpec[]
  specsTitle: string
  steps: LandingStep[]
  stepsTitle: string
  faqs: LandingFAQ[]
  ctaProduct: string   // passed as ?product= to /contact
  ctaLabel: string
}

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="border-b border-white/[0.06]">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between py-4 text-left text-white/80 hover:text-white transition-colors"
      >
        <span className="text-sm font-semibold pr-4">{q}</span>
        <ChevronDown size={16} className={`shrink-0 text-gold-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {open && (
          <m.p
            key="answer"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="pb-4 text-sm text-white/55 leading-relaxed overflow-hidden"
          >
            {a}
          </m.p>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function LandingPageTemplate({
  seo, eyebrow, h1, h1Gold, subtitle, badges, specs, specsTitle, steps, stepsTitle, faqs, ctaProduct, ctaLabel,
}: LandingPageProps) {
  const faqsJson = JSON.stringify(faqs)
  // Inject FAQPage JSON-LD
  useEffect(() => {
    const schema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map(f => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: { '@type': 'Answer', text: f.answer },
      })),
    }
    const script = document.createElement('script')
    script.type = 'application/ld+json'
    script.setAttribute('data-landing-faq', seo.path)
    script.textContent = JSON.stringify(schema)
    document.head.appendChild(script)
    return () => { script.remove() }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seo.path, faqsJson])

  return (
    <>
      <SEO
        title={seo.title}
        description={seo.description}
        keywords={seo.keywords.join(', ')}
        path={seo.path}
      />

      {/* Hero */}
      <section className="pt-12 pb-20 px-6 border-b border-white/[0.04] bg-navy-950">
        <div className="max-w-4xl mx-auto">
          <m.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs font-black uppercase tracking-[0.35em] text-gold-500 mb-5">
            {eyebrow}
          </m.p>
          <m.h1 initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}
            className="text-4xl md:text-5xl lg:text-6xl font-black text-white leading-[1.05] mb-4">
            {h1}{' '}
            <span className="text-gold-400">{h1Gold}</span>
          </m.h1>
          <m.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}
            className="text-white/55 text-lg max-w-2xl mb-8 leading-relaxed">
            {subtitle}
          </m.p>

          {/* Trust badges */}
          <div className="flex flex-wrap gap-2 mb-10">
            {badges.map(b => (
              <span key={b} className="flex items-center gap-1.5 text-xs font-mono text-white/60 border border-white/10 rounded-full px-3 py-1">
                <CheckCircle size={11} className="text-gold-400" />
                {b}
              </span>
            ))}
          </div>

          <Link
            to={`/contact?product=${encodeURIComponent(ctaProduct)}`}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold text-black text-sm"
            style={{ background: 'var(--gradient-gold-btn)', boxShadow: 'var(--shadow-gold)' }}
          >
            {ctaLabel}
            <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      {/* Specs table */}
      <section className="py-16 px-6 bg-navy-900">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-xs font-black uppercase tracking-[0.3em] text-white/35 mb-6">{specsTitle}</h2>
          <div className="border border-white/[0.06] rounded-2xl overflow-hidden">
            {specs.map((s, i) => (
              <div key={s.label} className={`flex items-center justify-between px-5 py-3.5 text-sm ${i % 2 === 0 ? 'bg-white/[0.02]' : ''}`}>
                <span className="text-white/50 font-mono">{s.label}</span>
                <span className="text-white font-semibold text-right">{s.value}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How to order steps */}
      <section className="py-16 px-6 bg-navy-950 border-t border-white/[0.04]">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-xs font-black uppercase tracking-[0.3em] text-white/35 mb-8">{stepsTitle}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {steps.map(s => (
              <div key={s.number} className="bg-navy-900 border border-white/[0.06] rounded-2xl p-5">
                <div className="text-2xl font-black text-gold-400 font-mono mb-3">{s.number}</div>
                <h3 className="text-sm font-bold text-white mb-2">{s.title}</h3>
                <p className="text-xs text-white/55 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 px-6 bg-navy-900 border-t border-white/[0.04]">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-xs font-black uppercase tracking-[0.3em] text-white/35 mb-6">Frequently Asked Questions</h2>
          {faqs.map(f => <FAQItem key={f.question} q={f.question} a={f.answer} />)}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-20 px-6 bg-navy-950 border-t border-white/[0.04] text-center">
        <p className="text-xs font-black uppercase tracking-[0.35em] text-gold-500 mb-4">Start a Trade</p>
        <h2 className="text-3xl md:text-4xl font-black text-white mb-6">Ready to place an order?</h2>
        <p className="text-white/50 mb-8 max-w-md mx-auto text-sm">Our trade desk responds within 24 hours with pricing, availability, and shipping terms.</p>
        <Link
          to={`/contact?product=${encodeURIComponent(ctaProduct)}`}
          className="inline-flex items-center gap-2 px-7 py-4 rounded-xl font-bold text-black"
          style={{ background: 'var(--gradient-gold-btn)', boxShadow: 'var(--shadow-gold)' }}
        >
          {ctaLabel}
          <ArrowRight size={15} />
        </Link>
      </section>
    </>
  )
}
