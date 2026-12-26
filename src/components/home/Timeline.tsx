import { useCallback, useLayoutEffect, useRef, useState, type FocusEvent } from 'react'
import { DragRail } from '@/components/motion/DragRail'
import { SplitWords } from '@/components/motion/SplitWords'
import { TransitionLink } from '@/components/motion/TransitionLink'
import { Picture } from '@/components/ui/Picture'
import { eventById, type EventPhoto } from '@/content/events'
import { milestones, timeline } from '@/content/home'
import { branchById } from '@/content/site'
import { SIZES } from '@/lib/images'
import { clamp, onFrame, useMediaQuery, useMotionOK } from '@/lib/motion'
import { cx } from '@/lib/utils'

interface Entry {
  key: string
  date: string
  label: string
  title: string
  body?: string
  photo?: EventPhoto
  href?: string
  crests?: readonly string[]
  /** Set on the first entry of each year. */
  year?: string
}

const entries: Entry[] = [
  ...milestones.map((m) => ({ key: m.date, ...m })),
  ...timeline.events.flatMap(({ id, photo }) => {
    const e = eventById(id)
    if (!e?.date) return []
    return [
      {
        key: id,
        date: e.date,
        label: e.dateLabel ?? e.date,
        title: e.title,
        photo: photo === undefined ? undefined : e.photos[photo],
        body: photo === undefined ? e.summary : undefined,
        href: e.photos.length ? `/gallery#${id}` : undefined,
      },
    ]
  }),
]
  .sort((a, b) => a.date.localeCompare(b.date))
  .map((e, i, all) => {
    const year = e.date.slice(0, 4)
    return year === all[i - 1]?.date.slice(0, 4) ? e : { ...e, year }
  })

/** Photographs hang at different heights and widths, like frames on a wall. */
const SHAPES = ['is-tall', 'is-wide', 'is-mid', 'is-wide', 'is-tall', 'is-mid']

function Item({ entry, index }: { entry: Entry; index: number }) {
  const inner = (
    <>
      {entry.photo ? (
        <span className={cx('time-photo', SHAPES[index % SHAPES.length])}>
          <Picture src={entry.photo.src} alt={entry.photo.alt} sizes={SIZES.reel} className="time-img" />
        </span>
      ) : (
        <span className="time-card">
          {entry.crests && (
            <span className="flex gap-3">
              {entry.crests.map((c) => (
                <img key={c} src={branchById(c)?.crest} alt="" width={72} height={72} loading="lazy" className="h-18 w-18" />
              ))}
            </span>
          )}
          <span className="block text-[1rem] leading-relaxed text-mist">{entry.body}</span>
        </span>
      )}
      <span className="time-text">
        <span className="block text-[0.875rem] font-medium text-gold-800">{entry.label}</span>
        <span className="time-title">{entry.title}</span>
      </span>
    </>
  )
  return (
    <div className="time-item">
      {entry.year && (
        <span aria-hidden className="time-year">
          {entry.year}
        </span>
      )}
      {entry.href ? (
        <TransitionLink to={entry.href} className="time-link">
          {inner}
        </TransitionLink>
      ) : (
        <div className="time-link">{inner}</div>
      )}
    </div>
  )
}

/**
 * Wide screens: the section is as tall as the strip is long, its stage sticks,
 * and scrolling down travels along the timeline.
 */
function PinnedTimeline() {
  const section = useRef<HTMLDivElement>(null)
  const strip = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLSpanElement>(null)
  const [height, setHeight] = useState<number>()

  useLayoutEffect(() => {
    const measure = () => {
      const s = strip.current
      if (s) setHeight(s.scrollWidth - document.documentElement.clientWidth + window.innerHeight)
    }
    measure()
    const ro = new ResizeObserver(measure)
    if (strip.current) ro.observe(strip.current)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])

  useLayoutEffect(
    () =>
      onFrame(() => {
        const el = section.current
        const s = strip.current
        if (!el || !s) return
        const r = el.getBoundingClientRect()
        // Nothing to do while the section is off screen.
        if (r.bottom < -200 || r.top > window.innerHeight + 200) return
        const p = clamp(-r.top / Math.max(1, r.height - window.innerHeight))
        s.style.transform = `translate3d(${-p * (s.scrollWidth - document.documentElement.clientWidth)}px, 0, 0)`
        if (bar.current) bar.current.style.transform = `scaleX(${p})`
      }),
    [],
  )

  // Tabbing through the entries moves the page so the focused one is in view.
  const reveal = useCallback((e: FocusEvent) => {
    const el = section.current
    const s = strip.current
    const item = (e.target as HTMLElement).closest<HTMLElement>('.time-item')
    if (!el || !s || !item || !(e.target as HTMLElement).matches(':focus-visible')) return
    const travel = s.scrollWidth - document.documentElement.clientWidth
    const want = clamp((item.offsetLeft - window.innerWidth * 0.3) / Math.max(1, travel))
    const top = el.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: top + want * (el.offsetHeight - window.innerHeight), behavior: 'instant' as ScrollBehavior })
  }, [])

  return (
    <div ref={section} style={{ height }} className="relative">
      <div className="sticky top-0 flex h-svh flex-col justify-center overflow-hidden">
        <div ref={strip} onFocus={reveal} className="time-strip">
          <div className="time-intro">
            <SplitWords as="h2" id="timeline-heading" text={timeline.heading} className="text-h2 text-navy" />
            <p data-reveal="up" className="mt-5 text-ink-soft">
              {timeline.intro}
            </p>
          </div>
          {entries.map((e, i) => (
            <Item key={e.key} entry={e} index={i} />
          ))}
        </div>
        <div aria-hidden className="container-page mt-6">
          <span className="block h-px overflow-hidden bg-[var(--rule)]">
            <span ref={bar} className="block h-full w-full origin-left scale-x-0 bg-gold-600" />
          </span>
        </div>
      </div>
    </div>
  )
}

/** Phones, tablets, and reduced motion: the same timeline on a swipeable rail. */
function RailTimeline() {
  return (
    <div className="py-24">
      <div className="container-page max-w-[40rem]">
        <SplitWords as="h2" id="timeline-heading" text={timeline.heading} className="text-h2 text-navy" />
        <p className="mt-4 text-ink-soft">{timeline.intro}</p>
      </div>
      <DragRail label="Timeline of IES" className="mt-10">
        {entries.map((e, i) => (
          <li key={e.key} className="w-[76vw] max-w-[22rem] shrink-0 snap-start">
            <Item entry={e} index={i} />
          </li>
        ))}
      </DragRail>
    </div>
  )
}

export function Timeline() {
  const motion = useMotionOK()
  const wide = useMediaQuery('(min-width: 64rem) and (min-height: 38rem)')
  return (
    <section id="timeline" aria-labelledby="timeline-heading" tabIndex={-1} className="relative border-t bg-paper">
      {motion && wide ? <PinnedTimeline /> : <RailTimeline />}
    </section>
  )
}
