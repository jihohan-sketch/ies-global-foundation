import { useEffect, useRef, useState } from 'react'
import { TransitionLink } from '@/components/motion/TransitionLink'
import { DragRail } from '@/components/motion/DragRail'
import { Picture } from '@/components/ui/Picture'
import { eventsByTheme, themeLabels, type EventTheme } from '@/content/events'
import { work } from '@/content/home'
import { cx } from '@/lib/utils'

const themes: EventTheme[] = ['forum', 'service', 'engagement']

/** What students do: one row of cards to swipe, for one kind of work at a time. */
export function Activities() {
  const [theme, setTheme] = useState<EventTheme>('forum')
  const wrap = useRef<HTMLDivElement>(null)
  const list = eventsByTheme(theme)

  // A new kind of work starts from its first card.
  useEffect(() => {
    wrap.current?.querySelector('ul')?.scrollTo({ left: 0 })
  }, [theme])

  const step = (dir: 1 | -1) => {
    const ul = wrap.current?.querySelector('ul')
    const card = ul?.querySelector('li')
    if (ul && card) ul.scrollBy({ left: dir * (card.offsetWidth + 20), behavior: 'smooth' })
  }

  return (
    <section id="work" aria-labelledby="work-heading" tabIndex={-1} className="section overflow-hidden bg-bone">
      <div className="container-page" data-reveal="up">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <div>
            <h2 id="work-heading" className="text-h2">{work.heading}</h2>
            <p className="text-lead mt-4 text-ink-soft">{work.intro}</p>
          </div>
          <div role="group" aria-label="Kind of work" className="segmented">
            {themes.map((t) => (
              <button key={t} type="button" aria-pressed={t === theme} onClick={() => setTheme(t)} className={cx('segment', t === theme && 'is-on')}>
                {t === 'forum' ? 'Ethics Forums' : themeLabels[t]}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-10 flex items-end justify-between gap-8" aria-live="polite">
          <div key={theme} className="index-detail max-w-[40rem]">
            <h3 className="text-h3">{work[theme].heading}</h3>
            <p className="mt-2 text-ink-soft">{work[theme].intro}</p>
          </div>
          <div className="flex gap-2 max-md:hidden">
            <button type="button" onClick={() => step(-1)} className="round-btn" aria-label="Previous activities">←</button>
            <button type="button" onClick={() => step(1)} className="round-btn" aria-label="More activities">→</button>
          </div>
        </div>
      </div>
      <div ref={wrap}>
        <DragRail label={`${themeLabels[theme]} activities`} className="mt-8">
          {list.map((e) => {
            // The petition record is a document; its second photograph is the place.
            const photo = e.photos[e.id === 'national-assembly-petition' ? 1 : 0]
            return (
              <li key={e.id} className="activity">
                <TransitionLink to={`/events/${e.id}`} className="activity-card">
                  <span className={cx('activity-photo', !photo && 'is-plain')}>
                    {photo ? <Picture src={photo.src} alt={photo.alt} /> : <span aria-hidden>{e.title.split(' — ')[1] ?? e.title}</span>}
                  </span>
                  <span className="activity-text">
                    <span className="text-[0.875rem] font-medium text-tint-800">{e.dateLabel ?? 'Date not recorded'}</span>
                    <span className="activity-title">{e.title}</span>
                    <span className="activity-body">{e.summary}</span>
                  </span>
                </TransitionLink>
              </li>
            )
          })}
        </DragRail>
      </div>
      <div className="container-page mt-8">
        <TransitionLink to="/gallery" className="btn btn-navy">
          <span className="btn-label">See the full gallery</span>
        </TransitionLink>
      </div>
    </section>
  )
}
