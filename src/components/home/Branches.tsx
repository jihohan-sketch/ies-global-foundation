import { useRef, type PointerEvent } from 'react'
import { Magnetic } from '@/components/motion/Magnetic'
import { branchesCopy } from '@/content/home'
import { branchRepresentatives } from '@/content/leadership'
import { branches } from '@/content/site'
import { useFinePointer, useMotionOK, useScrollProgress } from '@/lib/motion'
import { RepresentativeItem } from './PersonCard'
import { Section, SectionHeading } from './Section'

/**
 * A single route drawn between the two branches as the section scrolls into
 * view: the Foundation's job, as one line. Decorative; the cards below carry
 * the content.
 */
function Route() {
  const ref = useRef<SVGSVGElement>(null)
  const path = useRef<SVGPathElement>(null)
  const plane = useRef<SVGGElement>(null)
  const motion = useMotionOK()

  useScrollProgress(
    ref,
    (p) => {
      const t = Math.min(1, Math.max(0, (p - 0.15) / 0.45))
      const el = path.current
      if (!el) return
      const len = el.getTotalLength()
      el.style.strokeDasharray = `${len}`
      el.style.strokeDashoffset = `${len * (1 - t)}`
      const pt = el.getPointAtLength(len * t)
      if (plane.current) {
        plane.current.style.transform = `translate(${pt.x}px, ${pt.y}px)`
        plane.current.style.opacity = t > 0.02 && t < 0.98 ? '1' : '0'
      }
    },
    { enabled: motion },
  )

  return (
    <svg
      ref={ref}
      aria-hidden
      focusable="false"
      viewBox="0 0 1000 170"
      className="mt-14 hidden h-auto w-full overflow-visible md:block"
    >
      <path
        d="M120 130 C 340 -20, 660 -20, 880 130"
        fill="none"
        stroke="var(--rule-strong)"
        strokeWidth="1"
        strokeDasharray="2 8"
      />
      <path
        ref={path}
        d="M120 130 C 340 -20, 660 -20, 880 130"
        fill="none"
        stroke="var(--color-gold-600)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <g ref={plane} style={{ opacity: 0 }}>
        <circle r="6" fill="var(--color-gold)" />
        <circle r="14" fill="none" stroke="var(--color-gold)" strokeOpacity="0.4" className="route-pulse" />
      </g>
      {[
        { x: 120, label: 'Korea' },
        { x: 880, label: 'United States' },
      ].map((p) => (
        <g key={p.label} transform={`translate(${p.x} 130)`}>
          <circle r="7" fill="var(--color-navy)" />
          <circle r="15" fill="none" stroke="var(--color-navy)" strokeOpacity="0.2" />
          <text y="40" textAnchor="middle" className="fill-slate font-sans text-[15px]">
            {p.label}
          </text>
        </g>
      ))}
    </svg>
  )
}

/**
 * A branch card. A soft light follows the pointer across it and the card
 * tilts a degree or two towards it; the whole card is one link.
 */
function BranchCard({ branch, index }: { branch: (typeof branches)[number]; index: number }) {
  const fine = useFinePointer()
  const motion = useMotionOK()

  const move = (e: PointerEvent<HTMLAnchorElement>) => {
    if (!fine) return
    const el = e.currentTarget
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = (e.clientY - r.top) / r.height
    el.style.setProperty('--x', `${x * 100}%`)
    el.style.setProperty('--y', `${y * 100}%`)
    if (motion) {
      el.style.setProperty('--rx', `${(0.5 - y) * 2}deg`)
      el.style.setProperty('--ry', `${(x - 0.5) * 2.5}deg`)
    }
  }
  const leave = (e: PointerEvent<HTMLAnchorElement>) => {
    e.currentTarget.style.setProperty('--rx', '0deg')
    e.currentTarget.style.setProperty('--ry', '0deg')
  }

  return (
    <li data-reveal="up" style={{ '--d': `${index * 120}ms` } as React.CSSProperties} className="[perspective:1400px]">
      <a
        href={branch.href}
        target="_blank"
        rel="noopener noreferrer"
        onPointerMove={move}
        onPointerLeave={leave}
        data-cursor="Visit"
        className="branch-card group relative flex h-full min-h-[22rem] flex-col overflow-hidden rounded-[1.5rem] border bg-paper p-8 md:p-10"
      >
        <span aria-hidden className="branch-glow" />
        <span className="relative flex items-start justify-between gap-6">
          <span className="font-sans text-[0.875rem] text-slate">{branch.domain}</span>
          <Magnetic strength={0.4}>
            <span
              aria-hidden
              className="flex h-12 w-12 items-center justify-center rounded-full border text-navy transition-[background-color,color,border-color,transform] duration-500 group-hover:rotate-45 group-hover:border-navy group-hover:bg-navy group-hover:text-paper"
            >
              ↗
            </span>
          </Magnetic>
        </span>
        <span className="relative mt-auto block">
          <span className="block font-serif text-[clamp(2.5rem,4.5vw,4rem)] leading-none text-navy">
            {branch.name}
          </span>
          <span className="mt-4 block max-w-[28rem] text-ink-soft">{branch.summary}</span>
          <span className="mt-8 inline-flex items-baseline gap-3 font-medium text-navy">
            <span className="underline decoration-[var(--rule-strong)] underline-offset-[0.3em] transition-[text-decoration-color] group-hover:decoration-gold-600">
              {branch.linkLabel}
            </span>
          </span>
        </span>
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    </li>
  )
}

export function Branches() {
  return (
    <Section id="branches" labelledBy="branches-heading" tone="bone" sheet>
      <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:items-end lg:gap-20">
        <SectionHeading id="branches-heading">{branchesCopy.heading}</SectionHeading>
        <p data-reveal="up" className="text-lead text-ink-soft">
          {branchesCopy.intro}
        </p>
      </div>

      <Route />

      <ul className="mt-10 grid gap-5 md:mt-6 md:grid-cols-2">
        {branches.map((b, i) => (
          <BranchCard key={b.id} branch={b} index={i} />
        ))}
      </ul>

      <p data-reveal="up" className="mt-10 max-w-[44rem] text-ink-soft">
        {branchesCopy.closing}
      </p>

      {branchRepresentatives.length > 0 && (
        <div className="mt-16 border-t pt-8">
          <h3 className="label">{branchesCopy.presidentsLabel}</h3>
          <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {branchRepresentatives.map((p, i) => (
              <RepresentativeItem key={p.id} person={p} index={i} />
            ))}
          </ul>
        </div>
      )}
    </Section>
  )
}
