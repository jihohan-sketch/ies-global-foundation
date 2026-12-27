import { Field, Honeypot, TextAreaField } from '@/components/ui/FormFields'
import { FormFooter, FormSuccess } from '@/components/ui/FormStatus'
import { pathways, type PathwayId } from '@/content/join'
import type { Branch } from '@/content/site'
import { useInquiry } from '@/lib/useInquiry'

/**
 * Membership inquiries, for whatever a branch's own sign-up form does not
 * cover. The subject line starts with [Join] and the country, so the inbox can
 * be filtered by branch.
 */
export function JoinForm({ branch, pathway }: { branch: Branch | null; pathway: PathwayId }) {
  const way = pathways.find((p) => p.id === pathway)!
  const country = branch?.country ?? 'Another country'
  const form = useInquiry(
    (v) => ({
      subject: `[Join] ${country} — ${way.title} — ${v.name}`,
      fields: {
        Name: v.name,
        Email: v.email,
        'School or organization': v.organization,
        Country: country,
        'Getting in touch about': way.title,
        Message: v.message,
      },
    }),
    { message: 'Please tell us a little about why you are getting in touch.' },
  )

  if (form.status === 'success') {
    return (
      <FormSuccess title="Thank you" again="Send another" onAgain={form.restart}>
        {branch ? `Your message will be passed to ${branch.name}.` : 'Your message has reached the Foundation.'} The reply
        will come by email.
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
      <TextAreaField
        label={pathway === 'member' ? 'Why are you interested in IES?' : 'What do you have in mind?'}
        name="message"
        rows={5}
        required
        {...form.field('message')}
      />
      <FormFooter form={form} label={pathway === 'member' ? 'Send my application' : 'Send inquiry'} />
    </form>
  )
}
