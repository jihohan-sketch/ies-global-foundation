import { useState, type CSSProperties } from 'react'
import { SplitWords } from '@/components/motion/SplitWords'
import { TransitionLink } from '@/components/motion/TransitionLink'
import { Picture } from '@/components/ui/Picture'
import { eventById, eventMeta, eventsByTheme, pastEvents } from '@/content/events'
import { work } from '@/content/home'
import { SIZES } from '@/lib/images'
import { cx } from '@/lib/utils'
import { Section, SectionHeading } from './Section'

const toEvent = (id: string) => `/events/${id}`

/** Short names for the forum tabs: "First Ethics Forum — Bioethics" → parts. */
const forums = pastEvents(eventsByTheme('forum')).slice(0, 4).reverse().map((e) => {
  const [series, topic = series] = e.title.split(' — ')
  return { event: e, series: topic === series ? 'Ethics Forum' : series, topic }
})

/** Forums: one full-width photograph at a time, chosen from the four forums. */
function Forums() {
  const [at, setAt] = useState(forums.length - 1)
  const current = forums[at]
  return (
    <div data-ground="dark" className="stage bg-navy text-paper">
      {forums.map(({ event }, i) => {
        const photo = event.photos[0]
        return photo ? (
          <div key={event.id} aria-hidden={i !== at} className={cx('stage-photo', i === at && 'is-on')}>
            <Picture src={photo.src} alt={photo.alt} sizes={SIZES.full} />
          </div>
        ) : null
      })}
      <span aria-hidden className="stage-shade" />
      <div className="container-page relative flex min-h-[min(52rem,100svh)] flex-col justify-end pt-32 pb-10">
        <SplitWords as="h3" text={work.forum.heading} className="text-h2 max-w-[16ch] text-paper" />
        <p className="mt-4 max-w-[34rem] text-paper">{work.forum.intro}</p>
        <div className="mt-8 min-h-[7.5rem] max-w-[36rem]" aria-live="polite">
          <div key={current.event.id} className="index-detail">
            <p className="text-[0.875rem] text-gold-300">{eventMeta(current.event)}</p>
            <p className="mt-1 text-paper">{current.event.summary}</p>
            <TransitionLink to={toEvent(current.event.id)} className="link mt-2 inline-block font-medium">
              About this forum
            </TransitionLink>
          </div>
        </div>
        <div role="group" aria-label="Ethics Forums" className="stage-tabs">
          {forums.map((f, i) => (
            <button
              key={f.event.id}
              type="button"
              aria-pressed={i === at}
              onClick={() => setAt(i)}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setAt(i)}
              className={cx('stage-tab', i === at && 'is-on')}
            >
              <span className="block text-[0.8125rem] text-mist">{f.series.replace(' Ethics Forum', ' Forum')}</span>
              <span className="mt-0.5 block font-serif text-[1.25rem] leading-tight">{f.topic}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

/** Service: a collage at uneven scale. Each photograph names where it is from. */
const COLLAGE: { id: string; photo: number; area: string }[] = [
  { id: 'guro-happy-childrens-center', photo: 0, area: 'a' },
  { id: 'nanoom-korea-partnership', photo: 2, area: 'b' },
  { id: 'nanoom-korea-partnership', photo: 5, area: 'c' },
  { id: 'nanoom-korea-scholarship', photo: 0, area: 'd' },
  { id: 'jiguchon-childrens-center', photo: 0, area: 'e' },
]

function Service() {
  return (
    <div className="container-page py-24 md:py-32">
      <div className="collage">
        <div className="collage-text">
          <SplitWords as="h3" text={work.service.heading} className="text-h2 text-navy" />
          <p data-reveal="up" className="mt-4 max-w-[30rem] text-ink-soft">
            {work.service.intro}
          </p>
        </div>
        {COLLAGE.map(({ id, photo, area }, i) => {
          const e = eventById(id)
          const p = e?.photos[photo]
          if (!e || !p) return null
          return (
            <div
              key={p.src}
              data-reveal="up"
              style={{ gridArea: area, '--d': `${(i % 3) * 90}ms` } as CSSProperties}
            >
              <TransitionLink to={toEvent(e.id)} className="collage-tile">
                <Picture src={p.src} alt={p.alt} sizes={area === 'a' ? SIZES.wide : SIZES.half} />
                <span className="collage-caption">{e.title}</span>
              </TransitionLink>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/** Engagement: a ledger. Pointing at a row opens its photograph wider. */
function Engagement() {
  return (
    <div className="bg-bone">
      <div className="container-page py-24 md:py-32">
        <div className="grid gap-4 lg:grid-cols-[1fr_1fr] lg:items-end lg:gap-20">
          <SplitWords as="h3" text={work.engagement.heading} className="text-h2 text-navy" />
          <p data-reveal="up" className="max-w-[34rem] text-ink-soft">
            {work.engagement.intro}
          </p>
        </div>
        <ul className="mt-12 border-t border-[var(--rule-strong)]">
          {pastEvents(eventsByTheme('engagement')).slice(0, 6).map((e) => {
            // The petition record is a document; its second photograph is the place.
            const p = e.id === 'national-assembly-petition' ? e.photos[1] : e.photos[0]
            return (
              <li key={e.id} data-reveal="up">
                <TransitionLink to={toEvent(e.id)} className="ledger-row">
                  <span className="ledger-date">{e.dateLabel}</span>
                  <span className="ledger-text">
                    <span className="block font-serif text-[clamp(1.5rem,2.3vw,2.125rem)] leading-[1.1] text-navy">
                      {e.title}
                    </span>
                    <span className="mt-2 block text-[0.9375rem] text-ink-soft">{e.summary}</span>
                  </span>
                  {p && (
                    <span className="ledger-photo">
                      <Picture src={p.src} alt={p.alt} />
                    </span>
                  )}
                </TransitionLink>
              </li>
            )
          })}
        </ul>
        <TransitionLink to="/gallery" className="btn btn-navy mt-12">
          <span className="btn-label">See the full gallery</span>
        </TransitionLink>
      </div>
    </div>
  )
}

export function Work() {
  return (
    <Section id="work" labelledBy="work-heading" flush>
      <div className="container-page pt-24 pb-14 md:pt-32">
        <SectionHeading id="work-heading">{work.heading}</SectionHeading>
        <p data-reveal="up" className="text-lead mt-4 text-ink-soft">
          {work.intro}
        </p>
      </div>
      <Forums />
      <Service />
      <Engagement />
    </Section>
  )
}
