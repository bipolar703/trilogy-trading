import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import LandingPageTemplate from '@/components/landing/LandingPageTemplate'

export default function JordanPozzolanaEgypt() {
  const { t } = useTranslation()
  return (
    <>
      <LandingPageTemplate
        seo={{
          // Kept under 158: this was clamped and shipped ending in an ellipsis.
          description: 'Jordanian natural pozzolana for Egyptian cement producers. SGS-certified XRF, ASTM C618 Class N chemistry. FOB/CIF/CFR/DAP, min 500 MT.',
          keywords: ['pozzolana supplier Egypt', 'Jordan pozzolana Egypt', 'natural pozzolana Egypt', 'Jordan natural pozzolana supplier Egypt', 'pozzolana for Egyptian cement plants', 'volcanic tuff Egypt supplier'],
          path: '/jordan-pozzolana-egypt',
        }}
        eyebrow={t('landing.jordan_pozzolana_egypt.eyebrow')}
        h1={t('landing.jordan_pozzolana_egypt.h1')}
        h1Gold={t('landing.jordan_pozzolana_egypt.h1_gold')}
        subtitle={t('landing.jordan_pozzolana_egypt.subtitle')}
        badges={t('landing.jordan_pozzolana_egypt.badges', { returnObjects: true }) as string[]}
        specsTitle={t('landing.jordan_pozzolana_egypt.specs_title')}
        specs={t('landing.jordan_pozzolana_egypt.specs', { returnObjects: true }) as { label: string; value: string }[]}
        stepsTitle={t('landing.jordan_pozzolana_egypt.steps_title')}
        steps={t('landing.jordan_pozzolana_egypt.steps', { returnObjects: true }) as { number: string; title: string; desc: string }[]}
        faqs={t('landing.jordan_pozzolana_egypt.faqs', { returnObjects: true }) as { question: string; answer: string }[]}
        ctaProduct="pozzolana"
        ctaLabel={t('landing.jordan_pozzolana_egypt.cta_label')}
      />

      {/* Long-form technical content. The page was 405 words - a form with a
          spec sheet attached - which is thin for a query this specific and a
          SERP where every competing result is an academic paper, not a
          supplier. This section is what makes the page actually answer the
          question a cement-plant procurement engineer arrives with, not just
          collect their contact details. Placed after the template's own CTA,
          matching the existing pattern on this page (the internal link back
          to /products/pozzolana already sits below the CTA too) - the primary
          conversion path stays first, this is the depth for a reader who
          hasn't decided yet. */}
      <section className="py-20 px-6 bg-navy-900 border-t border-white/[0.04]">
        <div className="max-w-3xl mx-auto space-y-10">
          <div>
            <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight mb-4">
              {t('landing.jordan_pozzolana_egypt.deepdive.title')}
            </h2>
            <p className="text-white/70 leading-relaxed">
              {t('landing.jordan_pozzolana_egypt.deepdive.intro')}
            </p>
          </div>

          <div>
            <h3 className="text-lg font-bold text-white/90 mb-3">
              {t('landing.jordan_pozzolana_egypt.deepdive.chem_title')}
            </h3>
            <p className="text-white/70 leading-relaxed mb-3">
              {t('landing.jordan_pozzolana_egypt.deepdive.chem_body')}
            </p>
            <p className="text-xs text-white/45 leading-relaxed border-s-2 border-gold-500/30 ps-4">
              {t('landing.jordan_pozzolana_egypt.deepdive.chem_note')}
            </p>
          </div>

          <div>
            <h3 className="text-lg font-bold text-white/90 mb-3">
              {t('landing.jordan_pozzolana_egypt.deepdive.why_title')}
            </h3>
            <p className="text-white/70 leading-relaxed">
              {t('landing.jordan_pozzolana_egypt.deepdive.why_body')}
            </p>
          </div>

          <div>
            <h3 className="text-lg font-bold text-white/90 mb-3">
              {t('landing.jordan_pozzolana_egypt.deepdive.egypt_title')}
            </h3>
            <p className="text-white/70 leading-relaxed">
              {t('landing.jordan_pozzolana_egypt.deepdive.egypt_body')}
            </p>
          </div>

          <div>
            <h3 className="text-lg font-bold text-white/90 mb-3">
              {t('landing.jordan_pozzolana_egypt.deepdive.qualify_title')}
            </h3>
            <p className="text-white/70 leading-relaxed">
              {t('landing.jordan_pozzolana_egypt.deepdive.qualify_body')}
            </p>
          </div>
        </div>
      </section>

      {/* Internal link back to the primary Pozzolana commercial/technical page */}
      <section className="py-10 px-6 bg-navy-950 border-t border-white/[0.04] text-center">
        <p className="text-sm text-white/50">
          {t('landing.jordan_pozzolana_egypt.eyebrow')} ·{' '}
          <Link to="/products/pozzolana" className="text-gold-400 hover:text-gold-300 font-semibold underline underline-offset-4">
            View full Natural Pozzolana specifications
          </Link>
        </p>
      </section>
    </>
  )
}
