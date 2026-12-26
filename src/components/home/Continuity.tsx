import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import { Magnetic } from '@/components/motion/Magnetic'
import { HandoverNote } from './HandoverNote'
import { SplitWords } from '@/components/motion/SplitWords'
import { TransitionLink } from '@/components/motion/TransitionLink'
import { closingCta, continuity } from '@/content/home'
import { clamp, useMediaQuery, useMotionOK, useScrollProgress } from '@/lib/motion'
import { cx } from '@/lib/utils'
import { Section, SectionHeading } from './Section'

const ROWS = [
  { y: 46, start: 24, end: 196 },
  { y: 116, start: 164, end: 330 },
  { y: 186, start: 298, end: 416 },
]

/**
 * Successive teams drawn as overlapping terms. Each solid bar is a term in
 * office; it overlaps the next at the handover, then continues as a dotted
 * line: the former leader's continuing support.
 *
 * `progress` (0–1) draws it: in the pinned story it follows the scroll; in
 * the static layout it is simply complete.
 */
function HandoverFigure({ progress }: { progress: number }) {
  // Each of the three terms draws over its own third, and the handover arrow
  // and dotted support follow once the term is in.
  const part = (i: number) => clamp(progress * 3 - i)
  return (
    <figure className="w-full">
      <svg viewBox="0 0 440 220" className="h-auto w-full overflow-visible" aria-hidden focusable="false">
        {ROWS.map((r, i) => {
          const t = part(i)
          const len = r.end - r.start
          return (
            <g key={r.y}>
              {r.end < 416 && (
                <line
                  x1={r.end}
                  y1={r.y}
                  x2={416}
                  y2={r.y}
                  stroke="var(--color-gold)"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray="0.5 10"
                  style={{ opacity: clamp(t * 2 - 1), transition: 'opacity .3s' }}
                />
              )}
              <line
                x1={r.start}
                y1={r.y}
                x2={r.end}
                y2={r.y}
                stroke="var(--color-paper)"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={len}
                strokeDashoffset={len * (1 - t)}
              />
              {i < ROWS.length - 1 && (
                <path
                  d={`M${r.end - 16} ${r.y + 12} V${ROWS[i + 1].y - 12}`}
                  stroke="var(--color-gold-300)"
                  strokeWidth="1.5"
                  fill="none"
                  markerEnd="url(#handover-arrow)"
                  style={{ opacity: t >= 1 ? 1 : 0, transition: 'opacity .3s' }}
                />
              )}
              <circle
                cx={r.start + len * t}
                cy={r.y}
                r="9"
                fill="var(--color-gold)"
                style={{ opacity: t > 0 && t < 1 ? 1 : 0, transition: 'opacity .2s' }}
              />
            </g>
          )
        })}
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
 * The baton: a gold handle on a track that can be dragged (or moved with the
 * arrow keys) to walk the story. Dragging it scrolls the page, so the baton,
 * the scroll position and the story never disagree.
 */
function Baton({
  progress,
  steps,
  onScrub,
  onStep,
}: {
  progress: number
  steps: number
  onScrub: (p: number) => void
  onStep: (i: number) => void
}) {
  const track = useRef<HTMLDivElement>(null)
  const [dragging, setDragging] = useState(false)
  const active = Math.min(steps - 1, Math.floor(progress * steps))

  const at = (clientX: number) => {
    const r = track.current!.getBoundingClientRect()
    return clamp((clientX - r.left) / r.width)
  }
  const down = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    setDragging(true)
    onScrub(at(e.clientX))
  }
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (dragging) onScrub(at(e.clientX))
  }
  const up = () => setDragging(false)
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') onStep(Math.min(steps - 1, active + 1))
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') onStep(Math.max(0, active - 1))
    else if (e.key === 'Home') onStep(0)
    else if (e.key === 'End') onStep(steps - 1)
    else return
    e.preventDefault()
  }

  return (
    <div className="mt-10 max-w-[26rem]">
      <div
        ref={track}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        className={cx('baton-track', dragging && 'is-dragging')}
        data-cursor="Drag"
      >
        <span aria-hidden className="baton-rail">
          <span className="baton-fill" style={{ transform: `scaleX(${progress})` }} />
        </span>
        {Array.from({ length: steps }, (_, i) => (
          <span
            key={i}
            aria-hidden
            className={cx('baton-tick', i <= active && 'is-past')}
            style={{ left: `${((i + 0.5) / steps) * 100}%` }}
          />
        ))}
        <div
          role="slider"
          tabIndex={0}
          aria-label="Step in the handover"
          aria-valuemin={1}
          aria-valuemax={steps}
          aria-valuenow={active + 1}
          aria-valuetext={`Step ${active + 1} of ${steps}: ${continuity.steps[active].title}`}
          onKeyDown={key}
          className="baton"
          style={{ left: `${progress * 100}%` }}
        >
          <span aria-hidden className="baton-glow" />
        </div>
      </div>
      <p aria-hidden className="mt-3 text-[0.8125rem] text-mist">
        Drag the baton, or keep scrolling
      </p>
    </div>
  )
}

/**
 * The pinned story (wide screens, motion allowed). The section is four
 * screens tall; its stage sticks, and scrolling walks through the four steps
 * one at a time while the diagram draws alongside. The step list is still a
 * real ordered list: every step is in the DOM, and only its visibility
 * changes, so nothing is lost to assistive technology.
 */
function PinnedStory() {
  const wrap = useRef<HTMLDivElement>(null)
  const [p, setP] = useState(0)
  const steps = continuity.steps
  const active = Math.min(steps.length - 1, Math.floor(p * steps.length))

  useScrollProgress(
    wrap,
    (v) => setP((prev) => (Math.abs(prev - v) > 0.002 ? v : prev)),
    { mode: 'pin' },
  )

  const scrollTo = (frac: number, behavior: ScrollBehavior) => {
    const el = wrap.current
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY
    const span = el.offsetHeight - window.innerHeight
    window.scrollTo({ top: top + frac * span, behavior })
  }
  const jump = (i: number) => scrollTo((i + 0.5) / steps.length, 'smooth')
  const scrub = (frac: number) => scrollTo(Math.min(0.999, frac), 'instant' as ScrollBehavior)

  return (
    <div ref={wrap} className="relative" style={{ height: `${steps.length * 85 + 40}vh` }}>
      <div className="sticky top-0 flex h-svh items-center overflow-hidden">
        <div className="container-page grid w-full items-center gap-16 lg:grid-cols-[1fr_1.05fr]">
          <div>
            <SectionHeading id="continuity-heading">{continuity.heading}</SectionHeading>

            <ol className="relative mt-12 min-h-[15rem]">
              {steps.map((step, i) => (
                <li
                  key={step.title}
                  aria-current={i === active ? 'step' : undefined}
                  className={cx('story-step absolute inset-x-0 top-0', i === active && 'is-active')}
                >
                  <p className="flex items-baseline gap-4 text-gold">
                    <span className="font-serif text-[5rem] leading-none lining-nums tabular-nums">{i + 1}</span>
                    <span className="text-[0.875rem] text-mist">of {steps.length}</span>
                  </p>
                  <h3 className="mt-4 font-serif text-[clamp(2.25rem,3.6vw,3.25rem)] leading-[1.05] text-paper">
                    {step.title}
                  </h3>
                  <p className="mt-4 max-w-[30rem] text-[1.0625rem] text-mist">{step.body}</p>
                  {i === steps.length - 1 && (
                    <p className="mt-5 flex items-center gap-2 text-[0.9375rem] font-medium text-gold-300">
                      <span aria-hidden>↺</span>
                      {continuity.returnLabel}
                    </p>
                  )}
                </li>
              ))}
            </ol>

            <Baton progress={p} steps={steps.length} onScrub={scrub} onStep={jump} />
          </div>

          <HandoverFigure progress={clamp(p * 1.15)} />
        </div>
      </div>
    </div>
  )
}

/** Phones, tablets, reduced motion: the four steps as a connected grid. */
function StaticStory() {
  return (
    <div className="container-page py-24">
      <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <SectionHeading id="continuity-heading">{continuity.heading}</SectionHeading>
        <HandoverFigure progress={1} />
      </div>
      <ol className="mt-16 grid gap-px overflow-hidden rounded-[1.25rem] border bg-[var(--rule)] md:grid-cols-2 lg:grid-cols-4">
        {continuity.steps.map((step, i) => (
          <li
            key={step.title}
            data-reveal="up"
            style={{ '--d': `${i * 90}ms` } as CSSProperties}
            className="bg-navy-700 p-7 md:p-8"
          >
            <span
              aria-hidden
              className="flex h-10 w-10 items-center justify-center rounded-full border border-gold font-serif text-[1.125rem] text-gold lining-nums"
            >
              {i + 1}
            </span>
            <h3 className="text-h3 mt-6 text-paper">
              <span className="sr-only">Step {i + 1}: </span>
              {step.title}
            </h3>
            <p className="mt-2 text-[0.9375rem] text-mist">{step.body}</p>
            {i === continuity.steps.length - 1 && (
              <p className="mt-6 flex items-center gap-2 text-[0.875rem] font-medium text-gold-300">
                <span aria-hidden>↺</span>
                {continuity.returnLabel}
              </p>
            )}
          </li>
        ))}
      </ol>
    </div>
  )
}

export function Continuity() {
  const motion = useMotionOK()
  const wide = useMediaQuery('(min-width: 64rem) and (min-height: 36rem)')

  return (
    <Section id="continuity" labelledBy="continuity-heading" tone="navy" flush sheet>
      {motion && wide ? <PinnedStory /> : <StaticStory />}

      <div className="container-page pb-24 md:pb-32">
        <p className="max-w-[24ch] font-serif text-[clamp(1.75rem,3.4vw,3rem)] leading-[1.12] text-paper">
          <SplitWords text={continuity.closing} />
        </p>

        <div className="mt-16 grid gap-10 md:grid-cols-2 md:gap-12">
          {continuity.questions.map((item, i) => (
            <details
              key={item.q}
              data-reveal="up"
              style={{ '--d': `${i * 90}ms` } as CSSProperties}
              className="faq group border-t border-[var(--rule-strong)] pt-6"
              open
            >
              <summary className="flex items-start justify-between gap-6 text-h3 font-serif text-paper">
                {item.q}
                <span
                  aria-hidden
                  className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--rule-strong)] font-sans text-[1rem] text-gold transition-transform duration-500 group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="faq-body mt-3 text-mist">{item.a}</p>
            </details>
          ))}
        </div>

        <div data-reveal="up" className="mt-24">
          <HandoverNote />
        </div>

        <div
          data-reveal="up"
          className="cta-card relative mt-24 overflow-hidden rounded-[1.75rem] bg-gold p-8 text-navy md:p-14"
        >
          <span aria-hidden className="cta-sheen" />
          <div className="relative flex flex-col items-start justify-between gap-10 md:flex-row md:items-end">
            <div className="max-w-[36rem]">
              <h3 className="font-serif text-[clamp(2.25rem,4.4vw,4rem)] leading-[1.02] text-navy">
                {closingCta.heading}
              </h3>
              <p className="mt-4 text-navy/80">{closingCta.body}</p>
            </div>
            <Magnetic strength={0.35}>
              <TransitionLink
                to={closingCta.primary.href}
                className="btn btn-navy shrink-0 px-8 py-5 focus-visible:outline-navy"
              >
                <span className="btn-label">{closingCta.primary.label}</span>
              </TransitionLink>
            </Magnetic>
          </div>
        </div>
      </div>
    </Section>
  )
}
