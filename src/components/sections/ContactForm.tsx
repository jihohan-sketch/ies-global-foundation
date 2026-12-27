import { useEffect, useState } from 'react'
import { Field, Honeypot, SelectField, TextAreaField } from '@/components/ui/FormFields'
import { FormFooter, FormSuccess } from '@/components/ui/FormStatus'
import { useInquiry } from '@/lib/useInquiry'

const TOPICS = [
  { value: 'general', label: 'General inquiry' },
  { value: 'council', label: 'IES Leadership Council' },
  { value: 'branch', label: 'Branch support' },
  { value: 'media', label: 'Media' },
] as const

/** The general contact form. Delivery and validation are in lib/useInquiry.ts. */
export function ContactForm({ defaultTopic = 'general' }: { defaultTopic?: string }) {
  const [topic, setTopic] = useState(defaultTopic)
  useEffect(() => setTopic(defaultTopic), [defaultTopic])

  const form = useInquiry((v) => {
    const label = TOPICS.find((option) => option.value === topic)?.label ?? topic
    return {
      subject: `New IES inquiry — ${v.name} (${label})`,
      fields: {
        Name: v.name,
        Email: v.email,
        'School or organization': v.organization,
        Topic: label,
        Message: v.message,
      },
    }
  })

  if (form.status === 'success') {
    return (
      <FormSuccess title="Message sent" again="Send another message" onAgain={form.restart}>
        Thank you. We will reply by email.
      </FormSuccess>
    )
  }

  return (
    <form ref={form.ref} onSubmit={form.submit} noValidate className="space-y-6">
      <Honeypot />
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Name" name="name" required autoComplete="name" {...form.field('name')} />
        <Field label="Email" name="email" type="email" required autoComplete="email" {...form.field('email')} />
      </div>
      <Field label="School or organization" name="organization" autoComplete="organization" />
      <SelectField label="Topic" name="topic" value={topic} onChange={setTopic} options={TOPICS} />
      <TextAreaField
        label="Message"
        name="message"
        required
        {...form.field('message')}
        placeholder="Who you are, and what you are looking for."
      />
      <FormFooter form={form} label="Send message" />
    </form>
  )
}
