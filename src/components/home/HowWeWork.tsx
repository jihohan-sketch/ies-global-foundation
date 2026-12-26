import { useRef, useState, type CSSProperties } from 'react'
import mark from '@/assets/brand/ies-mark.png'
import { SplitWords } from '@/components/motion/SplitWords'
import { TransitionLink } from '@/components/motion/TransitionLink'
import { closingCta, howWeWork } from '@/content/home'
import { branches } from '@/content/site'
import { useMediaQuery, useMotionOK, useScrollProgress } from '@/lib/motion'
import { cx } from '@/lib/utils'
import { Section, SectionHeading } from './Section'

const HUB = { x: 260, y: 236 }
const SEATS = [
  { x: 86, y: 92 },
  { x: 434, y: 92 },
  { x: 260, y: 436 },
]

/**
 * The Foundation at the centre of its three branches. Each step adds to the
 * picture: the lines (connect), what travels along them (tasks), an outline
 * beside each branch (plan), and a gold ring that fills (funds).
 */
function Diagram({ step }: { step: number }) {
  return (
    <figure className="mx-auto w-full max-w-[34rem]">
      <svg viewBox="0 0 520 520" data-step={step} className="hub h-auto w-full overflow-visible" aria-hidden focusable="false">
        {SEATS.map((s, i) => (
          <g key={i} style={{ '--i': i } as CSSProperties}>
            <path d={`M${HUB.x} ${HUB.y} L${s.x} ${s.y}`} pathLength={1} className="hub-line" />
            <circle r="7" className="hub-task" style={{ offsetPath: `path("M${HUB.x} ${HUB.y} L${s.x} ${s.y}")` }} />
          </g>
        ))}
        {branches.map((b, i) => {
          const s = SEATS[i]
          const side = i === 1 ? -1 : 1
          return (
            <g key={b.id} transform={`translate(${s.x} ${s.y})`} style={{ '--i': i } as CSSProperties}>
              <circle r="56" className="hub-ring" />
              <circle r="56" pathLength={1} transform="rotate(-90)" className="hub-fund" />
              <image href={b.crest} x="-46" y="-46" width="92" height="92" />
              <text y="84" textAnchor="middle" className="fill-paper font-sans text-[15px]">
                {b.country}
              </text>
              <g transform={`translate(${side * 74 - (side < 0 ? 52 : 0)} -30)`} className="hub-plan">
                {[52, 40, 46].map((w, k) => (
                  <g key={k} transform={`translate(0 ${k * 15})`}>
                    <rect width="7" height="7" rx="1.5" />
                    <rect x="13" y="2" width={w - 13} height="3" rx="1.5" />
                  </g>
                ))}
              </g>
            </g>
          )
        })}
        <circle cx={HUB.x} cy={HUB.y} r="66" fill="var(--color-navy)" />
        <image href={mark} x={HUB.x - 62} y={HUB.y - 62} width="124" height="124" />
      </svg>
      <figcaption className="sr-only">
        Diagram: the Foundation at the center, connected to its branches in South Korea, the United States, and the
        United Kingdom, sending each of them tasks, plans, and funds.
      </figcaption>
    </figure>
  )
}

function Steps({ active, onPick }: { active: number; onPick: (i: number) => void }) {
  return (
    <ol className="mt-10">
      {howWeWork.steps.map((s, i) => (
        <li key={s.title} className={cx('how-step', i === active && 'is-on')}>
          <button type="button" aria-expanded={i === active} onClick={() => onPick(i)}>
            {s.title}
          </button>
          <div className="disclosure" data-open={i === active}>
            <div>
              <p className="max-w-[30rem] pb-5 text-mist">{s.body}</p>
            </div>
          </div>
        </li>
      ))}
    </ol>
  )
}

/** On wide screens the section holds still while scrolling walks the steps. */
function Story({ pinned }: { pinned: boolean }) {
  const wrap = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const n = howWeWork.steps.length

  useScrollProgress(wrap, (p) => setActive(Math.min(n - 1, Math.floor(p * n))), { mode: 'pin', enabled: pinned })

  const pick = (i: number) => {
    const el = wrap.current
    if (!pinned || !el) return setActive(i)
    const top = el.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: top + ((i + 0.5) / n) * (el.offsetHeight - window.innerHeight), behavior: 'smooth' })
  }

  return (
    <div ref={wrap} style={pinned ? { height: `${100 + n * 55}vh` } : undefined} className="relative">
      <div className={pinned ? 'sticky top-0 flex h-svh items-center overflow-hidden' : 'py-24'}>
        <div className="container-page grid w-full items-center gap-14 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
          <div>
            <SectionHeading id="how-heading">{howWeWork.heading}</SectionHeading>
            <Steps active={active} onPick={pick} />
          </div>
          <Diagram step={active + 1} />
        </div>
      </div>
    </div>
  )
}

export function HowWeWork() {
  const motion = useMotionOK()
  const wide = useMediaQuery('(min-width: 64rem) and (min-height: 40rem)')
  return (
    <Section id="how-we-work" labelledBy="how-heading" tone="navy" flush sheet>
      <Story key={String(motion && wide)} pinned={motion && wide} />

      <div className="container-page pb-24 md:pb-32">
        <p className="max-w-[24ch] font-serif text-[clamp(1.75rem,3.4vw,3rem)] leading-[1.12] text-paper">
          <SplitWords text={howWeWork.closing} />
        </p>
        <dl className="mt-14 grid gap-10 md:grid-cols-2 md:gap-12">
          {howWeWork.questions.map((item) => (
            <div key={item.q} data-reveal="up" className="border-t border-[var(--rule-strong)] pt-6">
              <dt className="text-h3 font-serif text-paper">{item.q}</dt>
              <dd className="mt-3 text-mist">{item.a}</dd>
            </div>
          ))}
        </dl>

        <div data-reveal="up" className="mt-24 rounded-[1.25rem] bg-gold p-8 text-navy md:p-14">
          <div className="flex flex-col items-start justify-between gap-10 md:flex-row md:items-end">
            <div className="max-w-[36rem]">
              <h3 className="font-serif text-[clamp(2.25rem,4.4vw,4rem)] leading-[1.02]">{closingCta.heading}</h3>
              <p className="mt-4">{closingCta.body}</p>
            </div>
            <TransitionLink
              to={closingCta.primary.href}
              className="btn btn-navy shrink-0 px-8 py-5 focus-visible:outline-navy"
            >
              <span className="btn-label">{closingCta.primary.label}</span>
            </TransitionLink>
          </div>
        </div>
      </div>
    </Section>
  )
}
