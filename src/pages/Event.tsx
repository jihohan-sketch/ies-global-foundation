import { useCallback, useState } from 'react'
import { useParams } from 'react-router-dom'
import { MediaWall } from '@/components/gallery/MediaWall'
import { Lightbox } from '@/components/motion/Lightbox'
import { SplitWords } from '@/components/motion/SplitWords'
import { TransitionLink } from '@/components/motion/TransitionLink'
import { StoryRow } from '@/components/news/StoryTile'
import { Prose } from '@/components/ui/Markdown'
import { Picture } from '@/components/ui/Picture'
import { eventById, eventMedia, events, phaseOf, themeLabels, type IesEvent } from '@/content/events'
import { storiesByEvent } from '@/content/news'
import { branchById } from '@/content/site'
import { SIZES, image } from '@/lib/images'
import { useSeo } from '@/lib/seo'
import NotFound from './NotFound'

const phaseLabels = { upcoming: 'Coming up', ongoing: 'Running now', past: 'Past event' }

function EventView({ event }: { event: IesEvent }) {
  const cover = event.photos[0]
  useSeo({
    title: event.title,
    description: event.summary,
    path: `/events/${event.id}`,
    image: cover && new URL(image(cover.src).src, location.origin).href,
  })
  const [open, setOpen] = useState<number | null>(null)
  const close = useCallback(() => setOpen(null), [])
  const branch = branchById(event.branch)!
  const media = eventMedia(event)
  const stories = storiesByEvent(event.id)
  const phase = phaseOf(event)
  // Undated events have no place in the sequence.
  const dated = events.filter((e) => e.date)
  const at = dated.indexOf(event)
  const [later, earlier] = at < 0 ? [] : [dated[at - 1], dated[at + 1]]

  const facts: [string, React.ReactNode][] = [
    ['Date', event.dateLabel ?? 'Not recorded'],
    ...(event.time ? [['Time', event.time] as [string, string]] : []),
    ...(event.location ? [['Place', event.location] as [string, string]] : []),
    ['Kind', themeLabels[event.theme]],
    [
      'Organized by',
      <TransitionLink key="branch" to={`/branches/${branch.id}`} className="link">
        {branch.name}
      </TransitionLink>,
    ],
  ]

  return (
    <article>
      <header data-ground="dark" className="event-hero bg-navy text-paper">
        {cover && (
          <div className="event-hero-photo">
            <Picture src={cover.src} alt={cover.alt} sizes={SIZES.full} eager />
          </div>
        )}
        <div className="container-page relative flex min-h-[min(40rem,78svh)] flex-col justify-end pt-10 pb-14">
          <TransitionLink to="/events" className="hero-line link mb-auto self-start text-[0.9375rem] font-medium">
            All events
          </TransitionLink>
          <p className="hero-line mt-24 flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.9375rem]">
            <span className={phase === 'past' ? 'text-mist' : 'rounded-full bg-gold px-3 py-0.5 font-semibold text-navy'}>
              {phaseLabels[phase]}
            </span>
            <span className="text-gold-300">{event.dateLabel}</span>
            <span className="text-mist">{branch.country}</span>
          </p>
          <SplitWords
            as="h1"
            text={event.title}
            trigger="load"
            delay={80}
            step={50}
            className="mt-4 max-w-[20ch] text-[clamp(2.5rem,5.6vw,5rem)] leading-[1] tracking-[-0.025em]"
          />
        </div>
      </header>

      <div className="container-page grid gap-x-20 gap-y-12 py-16 md:py-20 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div>
          <p className="max-w-[40rem] font-serif text-[clamp(1.5rem,2.3vw,2rem)] leading-[1.25] text-navy">{event.summary}</p>
          {event.details && <Prose className="mt-8">{event.details}</Prose>}
          {event.registrationUrl && phase !== 'past' && (
            <a href={event.registrationUrl} target="_blank" rel="noopener noreferrer" className="btn btn-navy mt-8">
              <span className="btn-label">Sign up for this event</span>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
        </div>
        <dl className="border-t">
          {facts.map(([label, value]) => (
            <div key={label} className="grid grid-cols-[7.5rem_1fr] gap-4 border-b py-3 text-[0.9375rem]">
              <dt className="text-slate">{label}</dt>
              <dd className="text-navy">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      {media.length > 0 && (
        <section aria-labelledby="event-photos" className="container-page pb-20">
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-4">
            <h2 id="event-photos" className="text-h2 text-navy">
              {event.videos?.length ? 'Photographs and films' : 'Photographs'}
            </h2>
            <TransitionLink to={`/gallery#${event.id}`} className="link font-medium text-navy">
              See it in the gallery
            </TransitionLink>
          </div>
          <MediaWall items={media} onOpen={(m) => setOpen(media.indexOf(m))} />
        </section>
      )}

      {stories.length > 0 && (
        <section aria-labelledby="event-stories" className="bg-bone">
          <div className="container-page py-20">
            <h2 id="event-stories" className="text-h2 text-navy">
              Read about it
            </h2>
            <ul className="mt-8 border-t border-[var(--rule-strong)]">
              {stories.map((s) => (
                <StoryRow key={s.slug} story={s} />
              ))}
            </ul>
          </div>
        </section>
      )}

      <nav aria-label="Other events" className="container-page grid gap-8 border-t py-12 sm:grid-cols-2">
        {earlier ? (
          <TransitionLink to={`/events/${earlier.id}`} className="event-step">
            <span>Before this</span>
            {earlier.title}
          </TransitionLink>
        ) : (
          <span />
        )}
        {later && (
          <TransitionLink to={`/events/${later.id}`} className="event-step sm:text-right">
            <span>After this</span>
            {later.title}
          </TransitionLink>
        )}
      </nav>
      <Lightbox items={media} index={open} onChange={setOpen} onClose={close} />
    </article>
  )
}

export default function Event() {
  const { id } = useParams()
  const event = eventById(id ?? '')
  return event ? <EventView key={event.id} event={event} /> : <NotFound />
}
