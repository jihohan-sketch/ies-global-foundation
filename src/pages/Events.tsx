import { Calendar } from '@/components/events/Calendar'
import { EventRow, StandingProgram, UpcomingEvent } from '@/components/events/EventRow'
import { BranchNotice } from '@/components/ui/BranchNotice'
import { Choice } from '@/components/ui/Choice'
import { PageHeader } from '@/components/ui/PageHeader'
import { events, ongoingEvents, pastEvents, themeLabels, upcomingEvents, type EventTheme } from '@/content/events'
import { latestCopy } from '@/content/home'
import { branches } from '@/content/site'
import { today } from '@/lib/dates'
import { useSeo } from '@/lib/seo'
import { useFilters } from '@/lib/useFilters'

const themes = Object.keys(themeLabels) as EventTheme[]

export default function Events() {
  useSeo({
    title: 'Events',
    description: 'The calendar of IES events in Korea, the United States, and the United Kingdom: what is next, what is running, and what has been.',
    path: '/events',
  })
  const { params, set, branch } = useFilters()
  const theme = themes.find((t) => t === params.get('theme'))
  const list = events.filter((e) => (!branch || e.branch === branch.id) && (!theme || e.theme === theme))
  const upcoming = upcomingEvents(list)
  const ongoing = ongoingEvents(list)
  const past = pastEvents(list)

  // Opens where there is something to see: the next event, or else the latest.
  const wanted = params.get('month')
  const month =
    wanted && /^\d{4}-(0[1-9]|1[0-2])$/.test(wanted)
      ? wanted
      : (upcoming[0]?.date ?? list.find((e) => e.date)?.date ?? today()).slice(0, 7)

  const years = [...new Set(past.map((e) => e.date?.slice(0, 4) ?? 'Undated'))]

  return (
    <div className="pb-28">
      <PageHeader eyebrow="Events" title="The IES calendar">
        <p>What each branch is planning, what is running, and what has already happened.</p>
      </PageHeader>

      <div className="gallery-bar">
        <div className="container-page flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-3">
          <Choice
            label="Country"
            value={branch?.id ?? 'all'}
            onChange={(v) => set({ branch: v === 'all' ? null : v, month: null })}
            options={[['all', 'All countries'], ...branches.map((b) => [b.id, b.country] as const)]}
          />
          <Choice
            label="Kind of event"
            value={theme ?? 'all'}
            onChange={(v) => set({ theme: v === 'all' ? null : v, month: null })}
            options={[['all', 'Every kind'], ...themes.map((t) => [t, themeLabels[t]] as const)]}
          />
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {list.length} {list.length === 1 ? 'event' : 'events'} shown
      </p>

      <div className="container-page mt-14 space-y-24">
        <section aria-labelledby="upcoming-heading">
          <h2 id="upcoming-heading" className="text-h2 text-navy">
            Coming up
          </h2>
          {upcoming.length > 0 ? (
            <ul className="mt-8 border-t border-[var(--rule-strong)]">
              {upcoming.map((e) => (
                <UpcomingEvent key={e.id} event={e} />
              ))}
            </ul>
          ) : branch && list.length === 0 && !theme ? (
            <div className="mt-8">
              <BranchNotice branch={branch}>{`Events from ${branch.name} will appear here as soon as the branch confirms them.`}</BranchNotice>
            </div>
          ) : (
            <p className="mt-5 max-w-[38rem] text-lead text-ink-soft">{latestCopy.noEvents}</p>
          )}
        </section>

        {list.length > 0 && (
          <section aria-labelledby="calendar-heading">
            <h2 id="calendar-heading" className="sr-only">
              Calendar
            </h2>
            <Calendar events={list} month={month} onMonth={(m) => set({ month: m })} />
          </section>
        )}

        {ongoing.length > 0 && (
          <section aria-labelledby="ongoing-heading">
            <h2 id="ongoing-heading" className="text-h2 text-navy">
              Running all year
            </h2>
            <ul className="mt-8 grid gap-x-8 gap-y-12 md:grid-cols-3">
              {ongoing.map((e) => (
                <StandingProgram key={e.id} event={e} />
              ))}
            </ul>
          </section>
        )}

        {past.length > 0 && (
          <section aria-labelledby="past-heading">
            <h2 id="past-heading" className="text-h2 text-navy">
              Past events
            </h2>
            {years.map((y) => (
              <div key={y} className="past-year">
                <h3 className="past-year-label">{y}</h3>
                <ul className="border-t">
                  {past
                    .filter((e) => (e.date?.slice(0, 4) ?? 'Undated') === y)
                    .map((e) => (
                      <EventRow key={e.id} event={e} country={!branch} />
                    ))}
                </ul>
              </div>
            ))}
          </section>
        )}
      </div>
    </div>
  )
}
