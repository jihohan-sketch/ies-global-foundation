import { TransitionLink } from '@/components/motion/TransitionLink'
import { Picture } from '@/components/ui/Picture'
import { phaseOf, type IesEvent } from '@/content/events'
import { branchById } from '@/content/site'
import { daysIn, lastDay, monthName, today } from '@/lib/dates'
import { SIZES } from '@/lib/images'
import { cx } from '@/lib/utils'

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

const iso = (y: number, m: number, d?: number) =>
  [y, String(m).padStart(2, '0'), ...(d ? [String(d).padStart(2, '0')] : [])].join('-')

/** A standing program is placed on the day it began; it is listed separately as running. */
const endOf = (e: IesEvent) => (e.ongoing ? e.date! : (e.endDate ?? e.date!))

/** Events touching a month, in the order they happened. */
const inMonth = (events: IesEvent[], month: string) =>
  events.filter((e) => e.date && e.date.slice(0, 7) <= month && endOf(e).slice(0, 7) >= month).reverse()

/** Events known to fall on a particular day. */
const onDay = (events: IesEvent[], day: string) =>
  events.filter((e) => e.date!.length > 7 && e.date! <= day && lastDay(endOf(e)) >= day)

export function Calendar({
  events,
  month,
  onMonth,
}: {
  events: IesEvent[]
  /** '2026-11' */
  month: string
  onMonth: (month: string) => void
}) {
  const [year, m] = month.split('-').map(Number)
  const now = today()
  const dated = events.filter((e) => e.date)
  const firstYear = Math.min(year, ...dated.map((e) => Number(e.date!.slice(0, 4))))
  const lastYear = Math.max(year, Number(now.slice(0, 4)), ...dated.map((e) => Number(endOf(e).slice(0, 4))))
  const years = Array.from({ length: lastYear - firstYear + 1 }, (_, i) => firstYear + i)

  const list = inMonth(events, month)
  const lead = new Date(year, m - 1, 1).getDay()
  const total = daysIn(year, m)
  const cells = Array.from({ length: Math.ceil((lead + total) / 7) * 7 }, (_, i) => {
    const d = i - lead + 1
    return d >= 1 && d <= total ? d : null
  })
  const weeks = Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7))

  const step = (by: number) => {
    const d = new Date(year, m - 1 + by, 1)
    onMonth(iso(d.getFullYear(), d.getMonth() + 1))
  }
  const atStart = month <= iso(firstYear, 1)
  const atEnd = month >= iso(lastYear + 1, 12)

  return (
    <div className="calendar">
      {/* The whole year at a glance: a tick for each event in each month. */}
      <div className="calendar-years">
        <div role="group" aria-label="Year" className="flex gap-1">
          {years.map((y) => (
            <button
              key={y}
              type="button"
              aria-pressed={y === year}
              onClick={() => {
                const first = dated.filter((e) => e.date!.startsWith(String(y))).at(0)?.date?.slice(0, 7)
                onMonth(first ?? iso(y, 1))
              }}
              className={cx('choice', y === year && 'is-on')}
            >
              {y}
            </button>
          ))}
        </div>
        <ol className="calendar-months">
          {Array.from({ length: 12 }, (_, i) => {
            const key = iso(year, i + 1)
            const n = inMonth(events, key).length
            return (
              <li key={key}>
                <button
                  type="button"
                  aria-pressed={key === month}
                  aria-label={`${monthName(i + 1)} ${year}, ${n === 1 ? '1 event' : `${n} events`}`}
                  onClick={() => onMonth(key)}
                  className={cx('calendar-month', key === month && 'is-on')}
                >
                  <span aria-hidden className="calendar-ticks">
                    {Array.from({ length: n }, (_, k) => (
                      <span key={k} />
                    ))}
                  </span>
                  <span aria-hidden>
                    {monthName(i + 1)[0]}
                    <span className="hidden md:inline">{monthName(i + 1).slice(1, 3)}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      </div>

      <div className="calendar-body">
        <div>
          <div className="mb-5 flex items-center justify-between gap-4">
            <h3 aria-live="polite" className="text-[clamp(1.75rem,3vw,2.5rem)] leading-none text-navy">
              {monthName(m)} {year}
            </h3>
            <div className="flex gap-2">
              <button type="button" onClick={() => step(-1)} disabled={atStart} aria-label="Previous month" className="calendar-step">
                <span aria-hidden>←</span>
              </button>
              <button type="button" onClick={() => step(1)} disabled={atEnd} aria-label="Next month" className="calendar-step">
                <span aria-hidden>→</span>
              </button>
            </div>
          </div>
          <table className="calendar-grid">
            <caption className="sr-only">
              Events in {monthName(m)} {year}
            </caption>
            <thead>
              <tr>
                {WEEKDAYS.map((d) => (
                  <th key={d} scope="col" abbr={d}>
                    <span className="md:hidden">{d[0]}</span>
                    <span className="hidden md:inline">{d.slice(0, 3)}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {weeks.map((week, w) => (
                <tr key={w}>
                  {week.map((d, i) => {
                    if (!d) return <td key={i} className="is-blank" />
                    const day = iso(year, m, d)
                    return (
                      <td key={i} className={cx(day === now && 'is-today')}>
                        <span className="calendar-day">
                          {d}
                          {day === now && <span className="sr-only"> (today)</span>}
                        </span>
                        {onDay(list, day).map((e) => {
                          // The title is given once, where the event begins; the
                          // days after it continue the bar.
                          const begins = e.date === day || d === 1
                          return (
                            <TransitionLink
                              key={e.id}
                              to={`/events/${e.id}`}
                              tabIndex={begins ? undefined : -1}
                              aria-hidden={begins ? undefined : true}
                              title={e.title}
                              className={cx('calendar-event', phaseOf(e) === 'upcoming' && 'is-next', !begins && 'is-more')}
                            >
                              <span>{begins ? e.title : ''}</span>
                            </TransitionLink>
                          )
                        })}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div key={month} className="index-detail">
          {list.length > 0 ? (
            <ul className="calendar-list">
              {list.map((e) => (
                <li key={e.id}>
                  <TransitionLink to={`/events/${e.id}`} className="calendar-item">
                    {e.photos[0] && (
                      <span className="calendar-item-photo">
                        <Picture src={e.photos[0].src} alt="" sizes={SIZES.portrait} />
                      </span>
                    )}
                    <span className="min-w-0">
                      <span className="block text-[0.875rem] font-medium text-tint-800">
                        {e.dateLabel} · {branchById(e.branch)!.country}
                      </span>
                      <span className="story-title">{e.title}</span>
                      {e.location && <span className="mt-1 block text-[0.875rem] text-slate">{e.location}</span>}
                    </span>
                  </TransitionLink>
                </li>
              ))}
            </ul>
          ) : (
            <p className="border-t border-[var(--rule-strong)] pt-6 font-semibold tracking-[-0.02em] text-[1.5rem] leading-snug text-navy">
              {month >= now.slice(0, 7) ? 'Nothing announced for this month yet.' : 'Nothing on record for this month.'}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
