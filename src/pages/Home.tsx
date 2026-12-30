import { useRef, type CSSProperties } from 'react'
import { UpcomingEvent } from '@/components/events/EventRow'
import { Activities } from '@/components/home/Activities'
import { PersonCard } from '@/components/home/PersonCard'
import { Years } from '@/components/home/Years'
import { DragRail } from '@/components/motion/DragRail'
import { Odometer } from '@/components/motion/Odometer'
import { RailArrows } from '@/components/motion/RailArrows'
import { TransitionLink } from '@/components/motion/TransitionLink'
import { LeadStory, StoryTile } from '@/components/news/StoryTile'
import { Picture } from '@/components/ui/Picture'
import { eventById, ongoingEvents, upcomingEvents } from '@/content/events'
import { branchesCopy, closingCta, council, hero, howWeWork, impactCopy, latestCopy, purpose } from '@/content/home'
import { impactAsOf, metrics } from '@/content/impact'
import { joinBand } from '@/content/join'
import { branchRepresentatives, councilAlumni, councilMembers, executiveTeam, foundingLeaders } from '@/content/leadership'
import { leadOf, stories } from '@/content/news'
import { branches, site } from '@/content/site'
import { SIZES } from '@/lib/images'
import { useSeo } from '@/lib/seo'
import { cx } from '@/lib/utils'

function Hero() {
  return (
    <section aria-labelledby="hero-heading" data-ground="dark" className="hero">
      <div className="hero-photo">
        <Picture src={hero.photo.src} alt={hero.photo.alt} sizes={SIZES.full} eager />
      </div>
      <div className="container-page hero-copy hero-line">
        <div>
          <p className="eyebrow">{hero.eyebrow}</p>
          <h1 id="hero-heading" className="text-display mt-3 text-white">
            {hero.headline.split('. ').map((s, i, all) => (
              <span key={s} className="block">{i < all.length - 1 ? `${s}.` : s}{' '}</span>
            ))}
          </h1>
        </div>
        <div className="hero-side">
          <p className="text-white">{hero.body}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <TransitionLink to={hero.secondary.to} className="btn btn-gold"><span className="btn-label">{hero.secondary.label}</span></TransitionLink>
            <TransitionLink to={hero.primary.to} className="btn btn-ghost"><span className="btn-label">{hero.primary.label}</span></TransitionLink>
          </div>
          <p className="mt-5 text-[0.875rem] text-mist">{hero.photo.caption}</p>
        </div>
      </div>
    </section>
  )
}

function Purpose() {
  return (
    <section id="purpose" aria-labelledby="purpose-heading" tabIndex={-1} className="section container-page">
      <p data-reveal="up" className="text-h2 max-w-[24ch] font-semibold text-navy">{purpose.aim}</p>
      <div data-reveal="up" className="mt-14 grid gap-x-10 gap-y-6 lg:grid-cols-4">
        <h2 id="purpose-heading" className="text-h3">{purpose.heading}</h2>
        {purpose.paragraphs.map((p) => <p key={p.slice(0, 20)} className="text-ink-soft">{p}</p>)}
      </div>
    </section>
  )
}

/** Figures and photographs share one grid; every figure links to its evidence. */
function Bento() {
  const by = (id: string) => metrics.find((m) => m.id === id)
  const lead = metrics[0]
  const tiles = [
    { id: 'countries', area: 'b' }, { id: 'projects', area: 'c' }, { id: 'forums', area: 'e' }, { id: 'signatures', area: 'f' }, { id: 'scholarship', area: 'h' },
  ]
  return (
    <section id="impact" aria-labelledby="impact-heading" tabIndex={-1} className="section !pt-0 container-page">
      <div data-reveal="up" className="flex flex-wrap items-end justify-between gap-4">
        <h2 id="impact-heading" className="text-h2">{impactCopy.heading}</h2>
        <p className="text-[0.9375rem] text-ink-soft">Figures as of {impactAsOf}</p>
      </div>
      <div className="bento" data-reveal="up">
        <TransitionLink to={lead.link ?? '/join'} data-ground="dark" className="tile tile-lead" style={{ gridArea: 'a' }}>
          <span className="text-[1.25rem] font-semibold">{lead.label}</span>
          <span>
            <span className="stat-giant"><Odometer value={lead.display} /></span>
            <span className="mt-4 block text-mist">{lead.note}</span>
            <span className="btn btn-gold mt-7"><span className="btn-label">Become one of them</span></span>
          </span>
        </TransitionLink>
        {tiles.map(({ id, area }) => {
          const m = by(id)
          return m && (
            <TransitionLink key={id} to={m.link ?? '/#impact'} className={cx('tile', id === 'forums' && 'is-pale')} style={{ gridArea: area }}>
              <span className={cx('stat', m.display.length > 5 && 'is-long')}><Odometer value={m.display} /></span>
              <span>
                <span className="block font-semibold">{m.label}</span>
                <span className="mt-1 block text-[0.9375rem] leading-normal text-ink-soft">{m.note}</span>
              </span>
            </TransitionLink>
          )
        })}
        {purpose.photos.map((p, i) => (
          <figure key={p.src} className="tile-photo" style={{ gridArea: i ? 'g' : 'd' } as CSSProperties}>
            <Picture src={p.src} alt={p.alt} sizes={SIZES.half} />
            <figcaption>{p.caption}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}

function Branches() {
  const photo = eventById('environmental-ethics-forum')?.photos[4]
  return (
    <section id="branches" aria-labelledby="branches-heading" tabIndex={-1} className="section container-page">
      <div data-reveal="up" className="max-w-[44rem]">
        <h2 id="branches-heading" className="text-h2">{branchesCopy.heading}</h2>
        <p className="text-lead mt-4 text-ink-soft">{branchesCopy.intro}</p>
      </div>
      <ul className="branch-cards" data-reveal="up">
        {branches.map((b) => (
          <li key={b.id} data-ground={b.id === 'united-kingdom' ? undefined : 'dark'} className={cx('branch-card', `is-${b.id}`)}>
            {b.id === 'korea' && photo && <Picture src={photo.src} alt={photo.alt} sizes={SIZES.half} className="branch-card-photo" />}
            <img src={b.crest} alt="" width={96} height={96} loading="lazy" className="relative h-24 w-24" />
            <div className="relative">
              <p className="text-[0.9375rem]">Established {b.established}</p>
              <h3 className="mt-1 text-[clamp(1.75rem,2.4vw,2.25rem)] leading-tight tracking-[-0.03em]">{b.country}</h3>
              <p className="mt-3">{b.summary}</p>
              <TransitionLink to={`/branches/${b.id}`} className={cx('btn mt-6', b.id === 'united-kingdom' ? 'btn-navy' : 'btn-gold')}>
                <span className="btn-label">{b.name}</span>
              </TransitionLink>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Latest() {
  const wrap = useRef<HTMLDivElement>(null)
  const lead = leadOf(stories)
  const upcoming = upcomingEvents().slice(0, 2)
  const ongoing = ongoingEvents()
  return (
    <section id="news" aria-labelledby="news-heading" tabIndex={-1} className="section !pt-0 overflow-hidden">
      <div data-reveal="up" className="container-page mb-8 flex flex-wrap items-end justify-between gap-4">
        <h2 id="news-heading" className="text-h2">{latestCopy.heading}</h2>
        <div className="flex flex-wrap items-center gap-3">
          <TransitionLink to="/news" className="btn btn-navy"><span className="btn-label">All news and stories</span></TransitionLink>
          <RailArrows wrap={wrap} what="stories" />
        </div>
      </div>
      <div ref={wrap}>
        <DragRail label={latestCopy.heading} itemClassName="news-rail">
          {lead && <li className="news-lead"><LeadStory story={lead} level="h3" /></li>}
          {stories.filter((s) => s !== lead).map((s) => <StoryTile key={s.slug} story={s} level="h3" />)}
        </DragRail>
      </div>
      <div className="container-page mt-10"><div className="calendar-card">
        <h3 className="text-h3">{latestCopy.events}</h3>
        <div>
          {upcoming.length > 0 ? (
            <ul>{upcoming.map((e) => <UpcomingEvent key={e.id} event={e} level="h4" />)}</ul>
          ) : (
            <p className="text-ink-soft">{latestCopy.noEvents}</p>
          )}
          {ongoing.length > 0 && (
            <p className="mt-3 text-[0.9375rem] text-ink-soft">
              Running all year:{' '}
              {ongoing.map((e, i) => (
                <span key={e.id}>{i > 0 && ', '}<TransitionLink to={`/events/${e.id}`} className="link font-medium text-navy">{e.title}</TransitionLink></span>
              ))}
            </p>
          )}
        </div>
        <TransitionLink to="/events" className="btn btn-navy"><span className="btn-label">Open the calendar</span></TransitionLink>
      </div></div>
    </section>
  )
}

function Council() {
  const top = [...councilMembers, ...foundingLeaders, ...councilAlumni]
  return (
    <section id="council" aria-labelledby="council-heading" tabIndex={-1} className="section bg-card">
      <div className="container-page">
        <div data-reveal="up" className="grid gap-x-20 gap-y-6 lg:grid-cols-2">
          <div>
            <h2 id="council-heading" className="text-h2">{council.heading}</h2>
            <p className="text-lead mt-3 text-ink-soft">{council.subtitle}</p>
          </div>
          <div className="space-y-3 text-ink-soft lg:pt-3"><p>{council.intro}</p><p>{council.contribution}</p></div>
        </div>
        <h3 className="sr-only">{council.membersLabel}</h3>
        <ul className="people-row">
          {top.map((p) => <PersonCard key={p.id} person={p} />)}
        </ul>
        <div className="mt-14 grid gap-x-5 gap-y-8 lg:grid-cols-4">
          <div>
            <h3 className="mb-4 font-semibold">{council.executiveLabel}</h3>
            <ul>{executiveTeam.map((p) => <PersonCard key={p.id} person={p} compact />)}</ul>
          </div>
          <div className="lg:col-span-3">
            <h3 className="mb-4 font-semibold">{council.branchLabel}</h3>
            <ul className="grid gap-3 md:grid-cols-2">{branchRepresentatives.map((p) => <PersonCard key={p.id} person={p} compact />)}</ul>
          </div>
        </div>
      </div>
    </section>
  )
}

function How() {
  return (
    <section id="how-we-work" aria-labelledby="how-heading" tabIndex={-1} className="section container-page">
      <h2 data-reveal="up" id="how-heading" className="text-h2">{howWeWork.heading}</h2>
      <ol className="how-cards" data-reveal="up">
        {howWeWork.steps.map((s) => (
          <li key={s.title}><h3 className="text-h3">{s.title}</h3><p className="text-ink-soft">{s.body}</p></li>
        ))}
      </ol>
      <div data-reveal="up" className="mt-14 grid gap-x-20 gap-y-8 lg:grid-cols-[1fr_1.4fr]">
        <p className="text-[clamp(1.5rem,2.4vw,2.125rem)] leading-tight font-semibold tracking-[-0.03em] text-navy">{howWeWork.closing}</p>
        <div className="space-y-3">
          {howWeWork.questions.map((q) => (
            <details key={q.q} className="faq"><summary>{q.q}</summary><p>{q.a}</p></details>
          ))}
        </div>
      </div>
    </section>
  )
}

function Join() {
  return (
    <section aria-labelledby="join-heading" className="container-page pb-20 md:pb-28">
      <div className="join-card" data-ground="dark" data-reveal="up">
        <div className="join-copy">
          <h2 id="join-heading" className="text-[clamp(2.5rem,5vw,4.5rem)] leading-[1.05] tracking-[-0.04em]">{joinBand.heading}</h2>
          <p className="text-lead mt-5 max-w-[30rem] text-mist">{joinBand.body}</p>
          <TransitionLink to="/join" className="btn btn-gold mt-8"><span className="btn-label">Join IES</span></TransitionLink>
          <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-1 text-[0.9375rem]">
            {branches.map((b) => <li key={b.id}><TransitionLink to={`/join?country=${b.id}#apply`} className="foot-link">in {b.inCountry}</TransitionLink></li>)}
          </ul>
        </div>
        <div className="join-photo"><Picture src={joinBand.photo.src} alt={joinBand.photo.alt} sizes={SIZES.half} /></div>
      </div>
      <div className="calendar-card !mt-5">
        <h2 className="text-h3">{closingCta.heading}</h2>
        <p className="text-ink-soft">{closingCta.body}</p>
        <TransitionLink to={closingCta.primary.href} className="btn btn-navy"><span className="btn-label">{closingCta.primary.label}</span></TransitionLink>
      </div>
    </section>
  )
}

export default function Home() {
  useSeo({ title: site.seo.title, description: site.seo.description, path: '/' })
  return (
    <>
      <Hero />
      <Purpose />
      <Bento />
      <Activities />
      <Branches />
      <Latest />
      <Council />
      <Years />
      <How />
      <Join />
    </>
  )
}
