/**
 * Download PDF button for one datasheet, with the soft gate from ADR-0001.
 *
 * First download in a browser asks for name, company and work email (a
 * datasheet request, saved as a lead). For 30 days after that, any datasheet
 * downloads directly (a repeat download): no form, no lead, one GA4 event.
 */
import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { Download, X } from 'lucide-react'
import { datasheetPdfPath, type Datasheet } from '@/data/datasheets'
import { saveDatasheetRequest, type DatasheetRequestForm } from '@/services/leadsService'
import { trackEvent } from '@/lib/analytics'

/** localStorage: millisecond timestamp of this browser's last datasheet request. */
export const GATE_KEY = 'datasheet_request_at'
export const GATE_TTL_MS = 30 * 24 * 60 * 60 * 1000

// localStorage throws in some private-browsing modes; then the form shows every time.
function gateIsOpen(): boolean {
  try {
    const at = Number(localStorage.getItem(GATE_KEY))
    return at > 0 && Date.now() - at < GATE_TTL_MS
  } catch {
    return false
  }
}
function setGate(open: boolean): void {
  try {
    if (open) localStorage.setItem(GATE_KEY, String(Date.now()))
    else localStorage.removeItem(GATE_KEY)
  } catch { /* see gateIsOpen */ }
}

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/
const EMPTY: DatasheetRequestForm = { name: '', company: '', email: '', phone: '' }
type Errors = Partial<Record<'name' | 'company' | 'email', string>>

const input =
  'w-full rounded-xl bg-white/[0.05] border border-white/15 px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-gold-500'

export default function DatasheetDownload({ datasheet }: { datasheet: Datasheet }) {
  const { t, i18n } = useTranslation()
  const isAr = i18n.language === 'ar'
  const uid = useId()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<DatasheetRequestForm>(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  const dialogRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  const tr = (key: string) => t(`common.datasheets.${key}`)
  const openPdf = () => window.open(datasheetPdfPath(datasheet.id), '_blank', 'noopener')

  // Modal keyboard contract: focus moves into the dialog, Tab stays inside it,
  // Escape closes, and focus returns to the trigger afterwards.
  useEffect(() => {
    if (!open) return
    const dialog = dialogRef.current
    const trigger = triggerRef.current
    dialog?.querySelector<HTMLElement>('input')?.focus()

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return setOpen(false)
      if (e.key !== 'Tab' || !dialog) return
      const items = dialog.querySelectorAll<HTMLElement>('button, input')
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      trigger?.focus()
    }
  }, [open])

  const handleClick = () => {
    if (gateIsOpen()) {
      openPdf()
      trackEvent('datasheet_download', { datasheet_id: datasheet.id })
      return
    }
    setErrors({})
    setOpen(true)
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const clean: DatasheetRequestForm = {
      name: form.name.trim(),
      company: form.company.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
    }
    const errs: Errors = {}
    if (clean.name.length < 2) errs.name = tr('request.errors.name')
    if (clean.company.length < 2) errs.company = tr('request.errors.company')
    if (!EMAIL_RE.test(clean.email)) errs.email = tr('request.errors.email')
    setErrors(errs)
    if (Object.keys(errs).length) return

    // Open inside the click's user gesture (popup blockers), and never wait on
    // the save: a Firestore or Telegram hiccup must not cost the buyer the file.
    openPdf()
    setGate(true)
    setOpen(false)
    setForm(EMPTY)
    void saveDatasheetRequest(clean, { id: datasheet.id, title: datasheet.title, grade: datasheet.grade })
      .then((id) => {
        if (id) return
        // Lead lost: forget the request so the next download asks again.
        setGate(false)
        trackEvent('lead_save_failed', { source: 'datasheet', datasheet_id: datasheet.id })
      })
  }

  const field = (name: 'name' | 'company' | 'email' | 'phone', type: string, required: boolean) => {
    const id = `${uid}-${name}`
    const error = name === 'phone' ? undefined : errors[name]
    return (
      <div>
        <label htmlFor={id} className="block text-xs font-bold uppercase tracking-widest text-white/60 mb-2">
          {tr(`request.${name}`)}
          {!required && <span className="ms-2 normal-case tracking-normal font-normal text-white/35">{tr('request.optional')}</span>}
        </label>
        <input
          id={id}
          type={type}
          dir={type === 'text' ? undefined : 'ltr'}
          maxLength={200}
          autoComplete={{ name: 'name', company: 'organization', email: 'email', phone: 'tel' }[name]}
          value={form[name]}
          onChange={(e) => setForm((f) => ({ ...f, [name]: e.target.value }))}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-err` : undefined}
          className={input}
        />
        {error && <p id={`${id}-err`} role="alert" className="mt-1.5 text-xs text-red-400">{error}</p>}
      </div>
    )
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={handleClick}
        className="w-full py-4 rounded-2xl bg-white/[0.05] border border-white/10 flex items-center justify-center gap-3 text-xs font-black uppercase tracking-[0.3em] text-white hover:bg-gold-500 hover:text-black transition"
      >
        <Download size={16} />
        {tr('download_pdf')}
      </button>

      {/* Portal: the datasheet card sits inside transformed (animated) ancestors,
          which would turn position:fixed into position:absolute. */}
      {open && createPortal(
        <div
          className="fixed inset-0 z-[300] flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-6"
          onClick={() => setOpen(false)}
          data-lenis-prevent
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${uid}-title`}
            dir={isAr ? 'rtl' : 'ltr'}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full sm:max-w-md max-h-[92svh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-navy-900 border border-white/10 p-6 sm:p-8 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={tr('request.close')}
              className="absolute top-4 end-4 p-2 rounded-full text-white/50 hover:text-white hover:bg-white/10 transition"
            >
              <X size={18} />
            </button>

            <h3 id={`${uid}-title`} className="text-xl font-black text-white pe-10">{tr('request.title')}</h3>
            <p className="mt-1 text-sm text-gold-400 font-semibold" dir="ltr">{datasheet.title} · {datasheet.grade}</p>
            <p className="mt-3 text-sm text-white/55 leading-relaxed">{tr('request.desc')}</p>

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              {field('name', 'text', true)}
              {field('company', 'text', true)}
              {field('email', 'email', true)}
              {field('phone', 'tel', false)}
              <button
                type="submit"
                className="w-full mt-2 py-4 rounded-2xl bg-gold-500 text-black text-xs font-black uppercase tracking-[0.25em] flex items-center justify-center gap-3 hover:bg-gold-400 transition"
              >
                <Download size={16} />
                {tr('request.submit')}
              </button>
            </form>
          </div>
        </div>,
        document.body,
      )}
    </>
  )
}
