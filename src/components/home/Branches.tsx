import { branchesCopy } from '@/content/home'
import { branchRepresentatives } from '@/content/leadership'
import { branches } from '@/content/site'
import { RepresentativeItem } from './PersonCard'
import { Section, SectionHeading } from './Section'

export function Branches() {
  return (
    <Section id="branches" labelledBy="branches-heading" tone="bone">
      <div className="max-w-[44rem]">
        <SectionHeading id="branches-heading">{branchesCopy.heading}</SectionHeading>
        <p className="text-lead mt-6 text-ink-soft">{branchesCopy.intro}</p>
      </div>

      {/* Each card is one link: the whole surface goes to the branch site. */}
      <ul className="mt-12 grid gap-5 md:grid-cols-2">
        {branches.map((b) => (
          <li key={b.id}>
            <a
              href={b.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex h-full flex-col rounded-[1.25rem] border bg-paper p-8 transition-[border-color,box-shadow] hover:border-gold-600 hover:shadow-[0_18px_40px_-24px_rgb(5_11_22/0.35)] md:p-10"
            >
              <span className="flex items-start justify-between gap-6">
                <span className="text-h3 font-serif text-navy">{b.name}</span>
                <span
                  aria-hidden
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-navy transition-colors group-hover:border-navy group-hover:bg-navy group-hover:text-paper"
                >
                  ↗
                </span>
              </span>
              <span className="mt-3 block text-ink-soft">{b.summary}</span>
              <span className="mt-10 flex flex-wrap items-baseline gap-x-3 pt-2">
                <span className="font-medium text-navy underline decoration-[var(--rule-strong)] underline-offset-[0.3em] group-hover:decoration-gold-600">
                  {b.linkLabel}
                </span>
                <span className="text-[0.8125rem] text-slate">{b.domain}</span>
              </span>
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>

      <p className="mt-10 max-w-[44rem] text-ink-soft">{branchesCopy.closing}</p>

      {branchRepresentatives.length > 0 && (
        <div className="mt-14 border-t pt-8">
          <h3 className="label">{branchesCopy.presidentsLabel}</h3>
          <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {branchRepresentatives.map((p) => (
              <RepresentativeItem key={p.id} person={p} />
            ))}
          </ul>
        </div>
      )}
    </Section>
  )
}
