import { useTranslation } from 'react-i18next'
import LandingPageTemplate from '@/components/landing/LandingPageTemplate'

export default function UreaJordan() {
  const { t } = useTranslation()
  return (
    <LandingPageTemplate
      seo={{
        description: 'Trilogy Trading supplies Urea 46%N (prilled and granular) to buyers across Jordan, Iraq, Egypt, and the Gulf. SGS-inspected, FOB/CIF, min 500 MT. 24h quote.',
        keywords: ['buy urea Jordan', 'urea 46N supplier MENA', 'urea prilled granular bulk', 'nitrogen fertilizer Jordan', 'urea importer Jordan', 'fertilizer supplier MENA'],
        path: '/buy-urea-jordan',
      }}
      eyebrow={t('landing.urea_jordan.eyebrow')}
      h1={t('landing.urea_jordan.h1')}
      h1Gold={t('landing.urea_jordan.h1_gold')}
      subtitle={t('landing.urea_jordan.subtitle')}
      badges={t('landing.urea_jordan.badges', { returnObjects: true }) as string[]}
      specsTitle={t('landing.urea_jordan.specs_title')}
      specs={t('landing.urea_jordan.specs', { returnObjects: true }) as { label: string; value: string }[]}
      stepsTitle={t('landing.urea_jordan.steps_title')}
      steps={t('landing.urea_jordan.steps', { returnObjects: true }) as { number: string; title: string; desc: string }[]}
      faqs={t('landing.urea_jordan.faqs', { returnObjects: true }) as { question: string; answer: string }[]}
      ctaProduct="fertilizers"
      ctaLabel={t('landing.urea_jordan.cta_label')}
    />
  )
}
