import { useEffect, useRef, useState } from 'react'
import { DragRail } from '@/components/motion/DragRail'
import { RailArrows, railOf, slideTo } from '@/components/motion/RailArrows'
import { TransitionLink } from '@/components/motion/TransitionLink'
import { Picture } from '@/components/ui/Picture'
import { timeline } from '@/content/home'
import { branchById } from '@/content/site'
import { years } from '@/content/story'
import { cx } from '@/lib/utils'

const moments = years.flatMap((y) => y.entries.map((e, i) => ({ ...e, year: y.year, first: i === 0 })))

/** The story since 2023 as one line that runs sideways. The years jump along it. */
export function Years() {
  const wrap = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(years[0].year)

  // The year buttons follow the line as it moves.
  useEffect(() => {
    const ul = railOf(wrap)?.ul
    if (!ul) return
    const update = () => {
      const rail = railOf(wrap)
      if (!rail) return
      const atEnd = ul.scrollLeft > ul.scrollWidth - ul.clientWidth - 8
      const i = atEnd ? moments.length - 1 : rail.stops.findLastIndex((s) => s <= ul.scrollLeft + 40)
      setAt(moments[Math.max(0, i)].year)
    }
    ul.addEventListener('scroll', update, { passive: true })
    return () => ul.removeEventListener('scroll', update)
  }, [])

  const jump = (year: string) => {
    const rail = railOf(wrap)
    if (rail) slideTo(rail.ul, rail.stops[moments.findIndex((m) => m.year === year)])
  }

  return (
    <section id="timeline" aria-labelledby="timeline-heading" tabIndex={-1} className="section overflow-hidden">
      <div data-reveal="up" className="container-page flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <div>
          <h2 id="timeline-heading" className="text-h2 max-w-[14ch]">{timeline.heading}</h2>
          <p className="text-lead mt-4 text-ink-soft">{timeline.intro}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div role="group" aria-label="Go to year" className="segmented is-white">
            {years.map((y) => (
              <button key={y.year} type="button" aria-pressed={y.year === at} onClick={() => jump(y.year)} className={cx('segment', y.year === at && 'is-on')}>
                {y.year}
              </button>
            ))}
          </div>
          <RailArrows wrap={wrap} what="moments" />
        </div>
      </div>
      <div ref={wrap}>
        <DragRail label={timeline.heading} className="mt-10" itemClassName="moments">
          {moments.map((e) => {
            const inner = (
              <>
                {e.photo && <span className="moment-photo"><Picture src={e.photo.src} alt={e.photo.alt} /></span>}
                {!e.photo && e.crests && (
                  <span className="moment-crests">{e.crests.map((c) => <img key={c} src={branchById(c)?.crest} alt="" width={72} height={72} loading="lazy" />)}</span>
                )}
                <span className="moment-text">
                  <span className="block text-[0.875rem] font-medium text-tint-800">{e.label}</span>
                  <span className="activity-title">{e.title}</span>
                  {!e.photo && <span className="activity-body">{e.body}</span>}
                </span>
              </>
            )
            return (
              <li key={e.key} className="moment">
                <span className={cx('moment-year', !e.first && 'is-same')} aria-hidden={!e.first}>{e.first ? e.year : ''}</span>
                {e.href ? <TransitionLink to={e.href} className="moment-card">{inner}</TransitionLink> : <div className="moment-card">{inner}</div>}
              </li>
            )
          })}
        </DragRail>
      </div>
    </section>
  )
}
