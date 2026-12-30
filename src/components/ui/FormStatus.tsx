import type { ReactNode } from 'react'
import type { Inquiry } from '@/lib/useInquiry'
import { FieldError } from './FormFields'

/** Replaces a form once it has been delivered. */
export function FormSuccess({
  title,
  children,
  again,
  onAgain,
}: {
  title: string
  children: ReactNode
  again: string
  onAgain: () => void
}) {
  return (
    <div className="border bg-bone p-10 text-center" role="status">
      <p className="text-h3 font-semibold tracking-[-0.02em] text-navy">{title}</p>
      <p className="mx-auto mt-4 max-w-md text-ink-soft">{children}</p>
      <button type="button" onClick={onAgain} className="link mt-6 text-[0.9375rem] font-medium text-navy">
        {again}
      </button>
    </div>
  )
}

/** The submit button, and what to do if sending fails. */
export function FormFooter({ form, label }: { form: Inquiry; label: string }) {
  return (
    <>
      {form.error && (
        <div role="alert" className="border border-red-700/40 bg-red-50 px-5 py-4">
          <FieldError id="form-error">{form.error}</FieldError>
          {form.draft && (
            <a href={form.draft} className="link mt-3 inline-block text-[0.875rem] text-navy">
              Send as an email instead — your answers are already filled in
            </a>
          )}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-6 pt-2">
        <button type="submit" disabled={form.status === 'submitting'} className="btn btn-navy disabled:opacity-60">
          <span className="btn-label">{form.status === 'submitting' ? 'Sending…' : label}</span>
        </button>
        <p className="text-[0.8125rem] text-slate">Your details are used only to reply.</p>
      </div>
    </>
  )
}
