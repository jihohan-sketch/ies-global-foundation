import { useRef, useState, type SubmitEvent } from 'react'
import { mailtoFallback, submitForm } from './forms'

type FieldName = 'name' | 'email' | 'message'

/** DOM order, so the first invalid field is also the topmost one. */
const REQUIRED: FieldName[] = ['name', 'email', 'message']

/** Deliberately permissive: it only catches the obvious typo before a round trip. */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const MISSING: Record<FieldName, string> = {
  name: 'Please enter your name.',
  email: 'Please enter your email address so we can reply.',
  message: 'Please tell us what your inquiry is about.',
}

function check(name: FieldName, value: string, missing: Record<FieldName, string>): string | undefined {
  const v = value.trim()
  if (!v) return missing[name]
  if (name === 'email' && !EMAIL_PATTERN.test(v)) {
    return 'Please enter a valid email address, for example name@school.org.'
  }
  return undefined
}

export type Inquiry = ReturnType<typeof useInquiry>

/**
 * Everything the site's forms share: validation, spam checks, and delivery.
 *
 * `compose` turns the entered values into the email that is sent. It goes out
 * through Web3Forms (see lib/forms.ts); if that fails the visitor is handed a
 * pre-filled mail draft, so what they typed is never lost.
 *
 * Spam protection needs no third-party script: a hidden honeypot field, and a
 * minimum time on the form, since bots submit almost instantly.
 */
export function useInquiry(
  compose: (values: Record<string, string>) => { subject: string; fields: Record<string, string | undefined> },
  messages: Partial<Record<FieldName, string>> = {},
) {
  const missing = { ...MISSING, ...messages }
  const ref = useRef<HTMLFormElement>(null)
  const startedAt = useRef(Date.now())
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [error, setError] = useState<string | null>(null)
  const [draft, setDraft] = useState<string | null>(null)
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({})

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setDraft(null)

    const form = event.currentTarget
    const values = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, String(v).trim()]))

    const found = Object.fromEntries(
      REQUIRED.flatMap((f) => {
        const message = check(f, values[f] ?? '', missing)
        return message ? [[f, message]] : []
      }),
    )
    setErrors(found)
    const first = REQUIRED.find((f) => found[f])
    if (first) {
      setStatus('error')
      // Go straight to the first problem rather than making the visitor hunt.
      const control = form.elements.namedItem(first)
      if (control instanceof HTMLElement) control.focus()
      return
    }

    // Checked last on purpose: a person is always told what is wrong with their
    // form first, so this only ever holds back a complete submission.
    if (Date.now() - startedAt.current < 3000) {
      setError('Please take a moment to complete the form before submitting.')
      setStatus('error')
      return
    }

    const { subject, fields } = compose(values)
    setStatus('submitting')
    try {
      await submitForm({ subject, fields, botcheck: values.company ?? '' })
      setStatus('success')
      form.reset()
    } catch {
      setDraft(mailtoFallback(subject, fields))
      setError('We could not send your message automatically.')
      setStatus('error')
    }
  }

  return {
    ref,
    status,
    error,
    draft,
    submit,
    restart: () => {
      startedAt.current = Date.now()
      setStatus('idle')
    },
    /** Error state and handlers for a required field. Validates on blur, not mid-word. */
    field: (name: FieldName) => ({
      error: errors[name],
      onBlur: (_: string, value: string) => setErrors((e) => ({ ...e, [name]: check(name, value, missing) })),
      onInput: () => setErrors((e) => (e[name] ? { ...e, [name]: undefined } : e)),
    }),
  }
}
