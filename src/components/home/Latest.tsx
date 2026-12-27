import { UpcomingEvent } from '@/components/events/EventRow'
import { TransitionLink } from '@/components/motion/TransitionLink'
import { LeadStory, StoryRow } from '@/components/news/StoryTile'
import { ongoingEvents, upcomingEvents } from '@/content/events'
import { latestCopy } from '@/content/home'
import { leadOf, stories } from '@/content/news'
import { Section, SectionHeading } from './Section'

/** The newest stories, and what is next on the calendar. */
export function Latest() {
  const lead = leadOf(stories)
  const others = stories.filter((s) => s !== lead).slice(0, 4)
  const upcoming = upcomingEvents().slice(0, 3)
  const ongoing = ongoingEvents()
  return (
    <Section id="news" labelledBy="news-heading" tone="bone">
      <div className="mb-12 flex flex-wrap items-baseline justify-between gap-x-10 gap-y-3">
        <SectionHeading id="news-heading">{latestCopy.heading}</SectionHeading>
        <TransitionLink to="/news" className="link font-medium">
          All news and stories
        </TransitionLink>
      </div>

      {lead && <LeadStory story={lead} level="h3" />}
      <ul className="mt-14 grid gap-x-12 border-t border-[var(--rule-strong)] md:grid-cols-2">
        {others.map((s) => (
          <StoryRow key={s.slug} story={s} />
        ))}
      </ul>

      <div className="mt-24 grid gap-x-20 gap-y-8 lg:grid-cols-[1fr_1.7fr]">
        <div>
          <h3 className="text-h2 text-navy">{latestCopy.events}</h3>
          <TransitionLink to="/events" className="btn btn-navy mt-7">
            <span className="btn-label">Open the calendar</span>
          </TransitionLink>
        </div>
        {upcoming.length > 0 ? (
          <ul className="border-t border-[var(--rule-strong)]">
            {upcoming.map((e) => (
              <UpcomingEvent key={e.id} event={e} level="h4" />
            ))}
          </ul>
        ) : (
          <div className="border-t border-[var(--rule-strong)] pt-6">
            <p className="max-w-[34rem] font-serif text-[1.625rem] leading-snug text-navy">{latestCopy.noEvents}</p>
            {ongoing.length > 0 && (
              <>
                <p className="mt-6 text-ink-soft">Running all year:</p>
                <ul className="mt-2 flex flex-wrap gap-x-7 gap-y-2">
                  {ongoing.map((e) => (
                    <li key={e.id}>
                      <TransitionLink to={`/events/${e.id}`} className="link font-medium text-navy">
                        {e.title}
                      </TransitionLink>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}
      </div>
    </Section>
  )
}
