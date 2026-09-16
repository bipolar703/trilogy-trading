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
