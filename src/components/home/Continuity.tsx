import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { closingCta, continuity } from '@/content/home'
import { Section, SectionHeading } from './Section'

/**
 * Successive teams drawn as overlapping terms. Each solid bar is a term in
 * office; it overlaps the next at the handover, then continues as a dotted
 * line: the former leader's continuing support. The bars draw in order the
 * first time the figure scrolls into view (unless reduced motion is set, in
 * which case the CSS leaves them drawn).
 */
function HandoverFigure() {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add('is-visible')
          io.disconnect()
        }
      },
      { threshold: 0.4 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const rows = [
    { y: 46, start: 24, end: 196 },
    { y: 116, start: 164, end: 330 },
    { y: 186, start: 298, end: 416 },
  ]
  return (
    <figure ref={ref} className="handover-draw w-full">
      <svg viewBox="0 0 440 220" className="h-auto w-full" aria-hidden focusable="false">
        {rows.map((r, i) => (
          <g key={r.y}>
            {r.end < 416 && (
              <line
                data-after
                x1={r.end}
                y1={r.y}
                x2={416}
                y2={r.y}
                stroke="var(--color-gold)"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeDasharray="0.5 10"
              />
            )}
            <line
              data-term={i}
              x1={r.start}
              y1={r.y}
              x2={r.end}
              y2={r.y}
              stroke="var(--color-paper)"
              strokeWidth="10"
              strokeLinecap="round"
            />
            {i < rows.length - 1 && (
              <path
                data-after
                d={`M${r.end - 16} ${r.y + 12} V${rows[i + 1].y - 12}`}
                stroke="var(--color-gold-300)"
                strokeWidth="1.5"
                fill="none"
                markerEnd="url(#handover-arrow)"
              />
            )}
          </g>
        ))}
        <defs>
          <marker
            id="handover-arrow"
            viewBox="0 0 10 10"
            refX="5"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M1 1 L9 5 L1 9" fill="none" stroke="var(--color-gold-300)" strokeWidth="1.6" />
          </marker>
        </defs>
      </svg>
      <figcaption>
        <span className="sr-only">
          Diagram: successive leadership teams overlap at each handover, and former leaders keep
          supporting the teams that follow.
        </span>
        <ul aria-hidden className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[0.8125rem] text-mist">
          <li className="flex items-center gap-2">
            <span className="block h-[5px] w-6 rounded-full bg-paper" /> Term in office
          </li>
          <li className="flex items-center gap-2">
            <span className="text-gold-300">↓</span> Handover
          </li>
          <li className="flex items-center gap-2">
            <span className="block w-6 border-t-[3px] border-dotted border-gold" /> Continuing support
          </li>
        </ul>
      </figcaption>
    </figure>
  )
}

/**
 * The four-step sequence. It is an ordered list first: the numbers, labels and
 * descriptions carry the meaning; the rails are drawn on top.
 */
function Sequence() {
  const last = continuity.steps.length - 1
  return (
    <ol className="grid gap-px overflow-hidden rounded-[1.25rem] border bg-[var(--rule)] md:grid-cols-4">
      {continuity.steps.map((step, i) => (
        <li key={step.title} className="relative bg-navy-700 p-7 md:p-8">
          <span
            aria-hidden
            className="flex h-10 w-10 items-center justify-center rounded-full border border-gold font-serif text-[1.125rem] text-gold [font-variant-numeric:lining-nums]"
          >
            {i + 1}
          </span>
          <h3 className="text-h3 mt-6 text-paper">
            <span className="sr-only">Step {i + 1}: </span>
            {step.title}
          </h3>
          <p className="mt-2 text-[0.9375rem] text-mist">{step.body}</p>
          {i === last && (
            <p className="mt-6 flex items-center gap-2 text-[0.875rem] font-medium text-gold-300">
              <span aria-hidden>↺</span>
              {continuity.returnLabel}
            </p>
          )}
        </li>
      ))}
    </ol>
  )
}

export function Continuity() {
  return (
    <Section id="continuity" labelledBy="continuity-heading" tone="navy">
      <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div>
          <SectionHeading id="continuity-heading">{continuity.heading}</SectionHeading>
          <p className="mt-6 max-w-[30ch] font-serif text-[1.5rem] leading-snug text-mist md:text-[1.75rem]">
            {continuity.closing}
          </p>
        </div>
        <HandoverFigure />
      </div>

      <div className="mt-16">
        <Sequence />
      </div>

      <div className="mt-16 grid gap-10 md:grid-cols-2 md:gap-12">
        {continuity.questions.map((item) => (
          <div key={item.q} className="border-t border-[var(--rule-strong)] pt-6">
            <h3 className="text-h3 text-paper">{item.q}</h3>
            <p className="mt-3 text-mist">{item.a}</p>
          </div>
        ))}
      </div>

      <div className="mt-20 flex flex-col items-start justify-between gap-8 rounded-[1.25rem] bg-gold p-8 text-navy md:flex-row md:items-center md:p-12">
        <div className="max-w-[40rem]">
          <h3 className="text-h2 text-navy">{closingCta.heading}</h3>
          <p className="mt-3 text-navy/80">{closingCta.body}</p>
        </div>
        <Link
          to={closingCta.primary.href}
          className="shrink-0 rounded-full bg-navy px-7 py-4 text-[0.9375rem] font-semibold text-paper transition-colors hover:bg-navy-600 focus-visible:outline-navy"
        >
          {closingCta.primary.label}
        </Link>
      </div>
    </Section>
  )
}
