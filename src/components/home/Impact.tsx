import type { CSSProperties } from 'react'
import { Odometer } from '@/components/motion/Odometer'
import { TransitionLink } from '@/components/motion/TransitionLink'
import { impactCopy } from '@/content/home'
import { impactAsOf, metrics } from '@/content/impact'
import { Section, SectionHeading } from './Section'

/**
 * The published figures: the first one set as large as the page allows, the
 * others as a ledger beneath it. All of them come from content/impact.ts.
 */
export function Impact() {
  const [lead, ...rest] = metrics
  if (!lead) return null
  return (
    <Section id="impact" labelledBy="impact-heading">
      <div className="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-3">
        <SectionHeading id="impact-heading">{impactCopy.heading}</SectionHeading>
        <p className="text-[0.9375rem] text-slate">Figures as of {impactAsOf}</p>
      </div>

      <div className="figure-lead">
        <p className="figure-giant">
          <Odometer value={lead.display} />
        </p>
        <div data-reveal="up" className="figure-lead-text">
          <p className="font-serif text-[clamp(1.75rem,2.8vw,2.5rem)] leading-none text-navy">{lead.label}</p>
          {lead.note && <p className="mt-3 text-ink-soft">{lead.note}</p>}
          {lead.link && (
            <TransitionLink to={lead.link} className="link mt-4 inline-block font-medium text-navy">
              Become one of them
            </TransitionLink>
          )}
        </div>
      </div>

      <ul className="figures">
        {rest.map((m, i) => {
          const inner = (
            <>
              <span className="figure-value">
                <Odometer value={m.display} />
              </span>
              <span className="figure-text">
                <span className="block font-medium text-navy">
                  {m.label}
                  {m.link && (
                    <span aria-hidden className="figure-go">
                      →
                    </span>
                  )}
                </span>
                {m.note && <span className="mt-1 block text-[0.9375rem] text-ink-soft">{m.note}</span>}
              </span>
            </>
          )
          return (
            <li key={m.id} data-reveal="up" style={{ '--d': `${(i % 2) * 90}ms` } as CSSProperties}>
              {m.link ? (
                <TransitionLink to={m.link} className="figure">
                  {inner}
                </TransitionLink>
              ) : (
                <div className="figure">{inner}</div>
              )}
            </li>
          )
        })}
      </ul>
    </Section>
  )
}
