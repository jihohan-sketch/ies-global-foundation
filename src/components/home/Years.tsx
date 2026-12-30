import { useState } from 'react'
import { TransitionLink } from '@/components/motion/TransitionLink'
import { Picture } from '@/components/ui/Picture'
import { timeline } from '@/content/home'
import { branchById } from '@/content/site'
import { years } from '@/content/story'
import { cx } from '@/lib/utils'

/** The story since 2023, one year at a time. */
export function Years() {
  const [at, setAt] = useState(years.length - 1)
  const { year, entries } = years[at]
  return (
    <section id="timeline" aria-labelledby="timeline-heading" tabIndex={-1} className="section container-page">
      <div data-reveal="up" className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <div>
          <h2 id="timeline-heading" className="text-h2 max-w-[14ch]">{timeline.heading}</h2>
          <p className="text-lead mt-4 text-ink-soft">{timeline.intro}</p>
        </div>
        <div role="group" aria-label="Year" className="segmented is-white">
          {years.map((y, i) => (
            <button key={y.year} type="button" aria-pressed={i === at} onClick={() => setAt(i)} className={cx('segment', i === at && 'is-on')}>
              {y.year}
            </button>
          ))}
        </div>
      </div>
      <ol key={year} aria-label={year} className="year-cards index-detail">
        {entries.map((e) => {
          const inner = (
            <>
              {e.photo ? (
                <span className="year-photo"><Picture src={e.photo.src} alt={e.photo.alt} sizes="12rem" /></span>
              ) : e.crests ? (
                <span className="flex flex-none gap-2 pl-2">
                  {e.crests.map((c) => <img key={c} src={branchById(c)?.crest} alt="" width={52} height={52} loading="lazy" />)}
                </span>
              ) : null}
              <span className="block min-w-0">
                <span className="block text-[0.875rem] font-medium text-tint-800">{e.label}</span>
                <span className="mt-1 block text-[1.125rem] leading-snug font-semibold tracking-[-0.02em]">{e.title}</span>
                {!e.photo && <span className="mt-1.5 block text-[0.9375rem] leading-normal text-ink-soft">{e.body}</span>}
              </span>
            </>
          )
          return (
            <li key={e.key}>
              {e.href ? <TransitionLink to={e.href} className="year-card">{inner}</TransitionLink> : <div className="year-card">{inner}</div>}
            </li>
          )
        })}
      </ol>
    </section>
  )
}
