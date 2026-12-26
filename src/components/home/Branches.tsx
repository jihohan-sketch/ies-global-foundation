import { useRef, useState } from 'react'
import world from '@/assets/brand/world.svg'
import { TransitionLink } from '@/components/motion/TransitionLink'
import { branchesCopy } from '@/content/home'
import { branches, type BranchId } from '@/content/site'
import { useMotionOK, useScrollProgress } from '@/lib/motion'
import { cx } from '@/lib/utils'
import { Section, SectionHeading } from './Section'

/** A curved route between two branches, bowing upwards. */
const arc = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  `M${a.x} ${a.y} Q${(a.x + b.x) / 2} ${Math.min(a.y, b.y) - Math.abs(a.x - b.x) * 0.16} ${b.x} ${b.y}`

const [korea, us, uk] = branches
const ROUTES: { ends: [BranchId, BranchId]; d: string }[] = [
  { ends: [us.id, uk.id], d: arc(us.map, uk.map) },
  { ends: [uk.id, korea.id], d: arc(uk.map, korea.map) },
  { ends: [us.id, korea.id], d: arc(us.map, korea.map) },
]

/**
 * The three branches as one picture: a map with the routes between them, and a
 * column for each country beneath. Pointing at either lights up the other.
 */
export function Branches() {
  const [active, setActive] = useState<BranchId | null>(null)
  const map = useRef<HTMLDivElement>(null)
  const motion = useMotionOK()

  // The routes draw themselves as the map comes into view.
  useScrollProgress(
    map,
    (p) => map.current?.style.setProperty('--draw', String(Math.min(1, Math.max(0, (p - 0.2) / 0.32)))),
    { enabled: motion },
  )

  return (
    <Section id="branches" labelledBy="branches-heading" tone="navy" flush sheet className="overflow-hidden">
      <div className="container-page grid gap-6 pt-24 md:pt-32 lg:grid-cols-[1.1fr_1fr] lg:items-end lg:gap-20">
        <SectionHeading id="branches-heading">{branchesCopy.heading}</SectionHeading>
        <p data-reveal="up" className="text-lead text-mist">
          {branchesCopy.intro}
        </p>
      </div>

      <div ref={map} className="atlas">
        <img src={world} alt="" width={1128} height={420} loading="lazy" className="block h-auto w-full" />
        <svg viewBox="0 0 1128 420" aria-hidden focusable="false" className="absolute inset-0 h-full w-full overflow-visible">
          {ROUTES.map((r) => (
            <path
              key={r.d}
              d={r.d}
              pathLength={1}
              className={cx('atlas-route', active && (r.ends.includes(active) ? 'is-lit' : 'is-dim'))}
            />
          ))}
        </svg>
        {branches.map((b) => (
          <TransitionLink
            key={b.id}
            to={`/branches/${b.id}`}
            onPointerEnter={() => setActive(b.id)}
            onPointerLeave={() => setActive(null)}
            onFocus={() => setActive(b.id)}
            onBlur={() => setActive(null)}
            className={cx('atlas-pin', active === b.id && 'is-lit')}
            style={{ left: `${(b.map.x / 1128) * 100}%`, top: `${(b.map.y / 420) * 100}%` }}
          >
            <img src={b.crest} alt="" width={64} height={64} loading="lazy" />
            <span>{b.country}</span>
          </TransitionLink>
        ))}
      </div>

      <ul className="branch-columns">
        {branches.map((b) => (
          <li key={b.id}>
            <TransitionLink
              to={`/branches/${b.id}`}
              onPointerEnter={() => setActive(b.id)}
              onPointerLeave={() => setActive(null)}
              onFocus={() => setActive(b.id)}
              onBlur={() => setActive(null)}
              className={cx('branch-column', active === b.id && 'is-lit')}
            >
              <span className="text-[0.875rem] text-gold-300">Established {b.established}</span>
              <span className="mt-3 block font-serif text-[clamp(2rem,3.2vw,3rem)] leading-none text-paper">
                {b.country}
              </span>
              <span className="mt-4 block text-mist">{b.summary}</span>
              <span className="branch-go">
                Explore {b.name} <span aria-hidden>→</span>
              </span>
            </TransitionLink>
          </li>
        ))}
      </ul>
    </Section>
  )
}
