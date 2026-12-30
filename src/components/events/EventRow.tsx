import { TransitionLink } from '@/components/motion/TransitionLink'
import { Picture } from '@/components/ui/Picture'
import { phaseOf, type IesEvent } from '@/content/events'
import { branchById } from '@/content/site'
import { SIZES } from '@/lib/images'
import { monthName } from '@/lib/dates'

/** One line in a list of events. */
export function EventRow({ event, country = false }: { event: IesEvent; country?: boolean }) {
  return (
    <li>
      <TransitionLink to={`/events/${event.id}`} className="event-row">
        <span className="text-[0.9375rem] text-slate">{event.dateLabel ?? 'Date not recorded'}</span>
        <span>
          <span className="font-semibold tracking-[-0.02em] text-[1.375rem] leading-tight text-navy">{event.title}</span>
          {country && <span className="mt-0.5 block text-[0.875rem] text-slate">{branchById(event.branch)!.country}</span>}
        </span>
        <span aria-hidden className="event-go">
          →
        </span>
      </TransitionLink>
    </li>
  )
}

/** An announced event: its day set large, so it cannot be mistaken for the past. */
export function UpcomingEvent({ event, level: H = 'h3' }: { event: IesEvent; level?: 'h3' | 'h4' }) {
  const [, month, day] = event.date!.split('-').map(Number)
  return (
    <li>
      <TransitionLink to={`/events/${event.id}`} className="upcoming">
        <span aria-hidden className="upcoming-date">
          <span className="upcoming-day">{day || monthName(month).slice(0, 3)}</span>
          <span>{day ? monthName(month) : event.date!.slice(0, 4)}</span>
        </span>
        <span className="min-w-0">
          <span className="text-[0.9375rem] font-medium text-tint-800">
            {[event.dateLabel, event.time].filter(Boolean).join(', ')}
          </span>
          <H className="text-h3 mt-1 text-navy">{event.title}</H>
          <span className="mt-1 block text-[0.9375rem] text-slate">
            {[event.location, branchById(event.branch)!.country].filter(Boolean).join(' · ')}
          </span>
          <span className="mt-3 block text-ink-soft">{event.summary}</span>
        </span>
        {event.photos[0] && (
          <span className="upcoming-photo">
            <Picture src={event.photos[0].src} alt="" sizes={SIZES.portrait} />
          </span>
        )}
      </TransitionLink>
    </li>
  )
}

/** A program that keeps running, shown by its photograph. */
export function StandingProgram({ event, level: H = 'h3' }: { event: IesEvent; level?: 'h3' | 'h4' }) {
  return (
    <li>
      <TransitionLink to={`/events/${event.id}`} className="standing">
        {event.photos[0] && (
          <span className="standing-photo">
            <Picture src={event.photos[0].src} alt={event.photos[0].alt} />
          </span>
        )}
        <span className="mt-4 block text-[0.875rem] font-medium text-tint-800">
          {phaseOf(event) === 'ongoing' ? event.dateLabel : `From ${event.dateLabel?.replace('Since ', '')}`}
        </span>
        <H className="story-title">{event.title}</H>
        <span className="mt-1 block text-[0.9375rem] text-ink-soft">{event.summary}</span>
      </TransitionLink>
    </li>
  )
}
