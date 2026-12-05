import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import SEO from '@/components/SEO'
import { getSEO } from '@/utils/seo'
import { useStructuredData } from '@/hooks/useStructuredData'
import { useSearchParams } from 'react-router'
import PageTransition from '@/components/PageTransition'
import { saveContactLead } from '@/services/leadsService'
import { trackEvent, EVENTS } from '@/lib/analytics'
import ContactHero from '@/components/contact/ContactHero'
import ContactSidebar from '@/components/contact/ContactSidebar'
import ContactForm, { WizardData } from '@/components/contact/ContactForm'

const EMPTY_FORM: WizardData = {
  product: '', volume: '', destination: '', incoterm: '',
  timeline: '', payment: '', name: '', company: '', email: '', phone: '', message: '',
}

const INVALID_CONTROL_SELECTORS: Partial<Record<keyof WizardData, string>> = {
  product: '[aria-label^="Select "][aria-pressed]',
  volume: '#rfq-volume',
  destination: '#rfq-destination',
  timeline: 'fieldset:nth-of-type(1) button[aria-pressed]',
  payment: 'fieldset:nth-of-type(2) button[aria-pressed]',
  name: '#rfq-name',
  email: '#rfq-email',
  phone: '#rfq-phone',
}

export default function Contact() {
  useStructuredData('/contact')
  const { t } = useTranslation()
  const [searchParams] = useSearchParams()
  const preselectedProduct = searchParams.get('product')

  const [submitted, setSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState(false)
  const [shaking, setShaking] = useState(false)
  const [step, setStep] = useState(preselectedProduct ? 2 : 1)
  const [direction, setDirection] = useState(1)
  const [errors, setErrors] = useState<Partial<Record<keyof WizardData, string>>>({})
  const [formData, setFormData] = useState<WizardData>({
    ...EMPTY_FORM,
    product: preselectedProduct || '',
  })

  const set = (field: keyof WizardData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    setErrors(prev => ({ ...prev, [field]: undefined }))
  }

  const isEpcf = formData.product === 'epcf'

  const validate = (): boolean => {
    const errs: Partial<Record<keyof WizardData, string>> = {}
    if (step === 1 && !formData.product) errs.product = t('contact.errors.select_product')
    if (step === 2 && !isEpcf) {
      if (!formData.volume) errs.volume = t('contact.errors.volume_required')
      if (!formData.destination) errs.destination = t('contact.errors.destination_required')
    }
    if (step === 3 && !isEpcf) {
      if (!formData.timeline) errs.timeline = t('contact.errors.timeline_required')
      if (!formData.payment) errs.payment = t('contact.errors.payment_required')
    }
    if (step === 4) {
      if (!formData.name || formData.name.length < 2) errs.name = t('contact.errors.name_required')
      if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
        errs.email = t('contact.errors.email_invalid')
      if (!formData.phone || formData.phone.length < 5) errs.phone = t('contact.errors.phone_required')
    }
    setErrors(errs)

    // Keep keyboard and screen-reader users in the form when validation blocks
    // progress. Focus the first invalid control in the same order as its error.
    const firstInvalidField = Object.keys(errs)[0] as keyof WizardData | undefined
    if (firstInvalidField) {
      const selector = INVALID_CONTROL_SELECTORS[firstInvalidField]
      if (selector) document.querySelector<HTMLElement>(selector)?.focus()
    }

    return Object.keys(errs).length === 0
  }

  useEffect(() => {
    if (!error) return
    const timer = setTimeout(() => setError(false), 6000)
    return () => clearTimeout(timer)
  }, [error])

  const triggerShake = () => { setShaking(true); setTimeout(() => setShaking(false), 500) }
  const goNext = () => {
    if (!validate()) { triggerShake(); return }
    setDirection(1)
    // EPC+F inquiries skip steps 2-3 (commodity-specific) and jump straight to contact details
    if (isEpcf && step === 1) { setStep(4); return }
    if (isEpcf && step === 4) { return } // should hit submit, not next
    setStep(s => s + 1)
  }
  const goBack = () => {
    setErrors({})
    setError(false)
    setDirection(-1)
    // When going back from step 4 on EPC+F, return to step 1
    if (isEpcf && step === 4) { setStep(1); return }
    setStep(s => s - 1)
  }

  const handleSubmit = async () => {
    if (!validate()) { triggerShake(); return }
    setIsSubmitting(true)
    setError(false)
    try {
      trackEvent(EVENTS.FORM_SUBMIT, { form_id: 'rfq_wizard' })
      const timeout = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Request timed out')), 10000)
      )
      const id = await Promise.race([saveContactLead(formData), timeout])
      if (id === null) throw new Error('Firestore returned null — write failed')
      setSubmitted(true)
    } catch (err) {
      console.error('[Contact] Firebase write failed:', err)
      setError(true)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleNewRfq = () => {
    setSubmitted(false)
    setStep(1)
    setFormData(EMPTY_FORM)
  }

  return (
    <PageTransition>
      <div className="bg-navy-950">
        <SEO
          title={getSEO('/contact').title}
          description="Submit an RFQ to Trilogy Trading LLC. Our trade desk responds within 24 hours with competitive pricing and supply terms."
          path="/contact"
          keywords={getSEO('/contact').keywords.join(', ')}
          dateModified="2026-06-24"
        />

        <ContactHero />

        <section aria-label="RFQ submission form and contact information" className="py-16 px-6 relative">
          <div className="max-w-7xl mx-auto grid lg:grid-cols-[1fr_2fr] lg:items-start gap-10 relative z-10">
            <ContactSidebar />
            <ContactForm
              step={step}
              direction={direction}
              formData={formData}
              errors={errors}
              submitted={submitted}
              isSubmitting={isSubmitting}
              error={error}
              shaking={shaking}
              set={set}
              goNext={goNext}
              goBack={goBack}
              handleSubmit={handleSubmit}
              onDismissError={() => setError(false)}
              onNewRfq={handleNewRfq}
            />
          </div>
        </section>
      </div>
    </PageTransition>
  )
}
