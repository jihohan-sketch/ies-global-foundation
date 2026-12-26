import { useCallback, useState } from 'react'
import { useParams } from 'react-router-dom'
import { MediaWall } from '@/components/gallery/MediaWall'
import { PersonCard } from '@/components/home/PersonCard'
import { Lightbox } from '@/components/motion/Lightbox'
import { SplitWords } from '@/components/motion/SplitWords'
import { TransitionLink } from '@/components/motion/TransitionLink'
import { BranchNotice } from '@/components/ui/BranchNotice'
import { eventMedia, eventsByBranch, photoItem } from '@/content/events'
import { branchRepresentatives } from '@/content/leadership'
import { branchById, branches, instagramUrl, site, type Branch as BranchData } from '@/content/site'
import { useSeo } from '@/lib/seo'
import { cx } from '@/lib/utils'
import NotFound from './NotFound'

/** Steps between the three countries; shown at the top of every branch page. */
function BranchTabs({ current }: { current: BranchData }) {
  return (
    <nav aria-label="Branches" className="border-t">
      <ul className="container-page grid grid-cols-3">
        {branches.map((b) => (
          <li key={b.id}>
            <TransitionLink
              to={`/branches/${b.id}`}
              aria-current={b.id === current.id ? 'page' : undefined}
              className={cx('branch-tab', b.id === current.id && 'is-on')}
            >
              {b.country}
            </TransitionLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/**
 * One template for all three branches, so each gets the same page. Leaders,
 * events, and photographs fill in from the content files; whatever a branch
 * does not have yet is said plainly rather than left out.
 */
function BranchView({ branch }: { branch: BranchData }) {
  useSeo({ title: branch.name, description: branch.summary, path: `/branches/${branch.id}` })
  const [open, setOpen] = useState<number | null>(null)
  const close = useCallback(() => setOpen(null), [])

  const leaders = branchRepresentatives.filter((p) => p.branch === branch.id)
  const events = eventsByBranch(branch.id)
  const media = events.flatMap((e) => eventMedia(e))
  // A few recent photographs, two from each of the latest events.
  const recent = events.slice(0, 4).flatMap((e) => e.photos.slice(0, 2).map((p) => photoItem(e, p)))

  return (
    <>
      <header data-ground="dark" className="branch-hero bg-navy text-paper">
        <div className="container-page grid items-center gap-10 py-16 md:grid-cols-[1fr_auto] md:gap-20 md:py-24">
          <div>
            <p className="hero-line eyebrow">Established {branch.established}</p>
            <SplitWords
              as="h1"
              text={branch.name}
              trigger="load"
              delay={80}
              step={70}
              className="text-display mt-4 max-w-[12ch] text-paper"
            />
            <p className="hero-line hero-line-late text-lead mt-6 max-w-[34rem] text-mist">{branch.summary}</p>
            <div className="hero-line hero-line-late mt-9 flex flex-wrap gap-3">
              <a href={branch.href} target="_blank" rel="noopener noreferrer" className="btn btn-gold">
                <span className="btn-label">{branch.linkLabel}</span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              <TransitionLink to="/contact?topic=branch" className="btn btn-ghost">
                <span className="btn-label">Contact the Foundation</span>
              </TransitionLink>
            </div>
          </div>
          <img
            src={branch.crest}
            alt={`Crest of ${branch.name}`}
            width={360}
            height={360}
            className="hero-line w-44 md:w-[min(24rem,30vw)]"
          />
        </div>
        <BranchTabs current={branch} />
      </header>

      <div className="container-page space-y-24 py-20 md:py-28">
        <section aria-labelledby="branch-leaders">
          <h2 id="branch-leaders" className="text-h2 text-navy">
            Leadership
          </h2>
          {leaders.length > 0 ? (
            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {leaders.map((p, i) => (
                <PersonCard key={p.id} person={p} index={i} compact />
              ))}
            </ul>
          ) : (
            <p className="mt-6 text-ink-soft">The leadership of {branch.name} will be announced here.</p>
          )}
        </section>

        <section aria-labelledby="branch-events">
          <h2 id="branch-events" className="text-h2 text-navy">
            Activities
          </h2>
          {events.length > 0 ? (
            <ul className="mt-8 border-t">
              {events.map((e) => (
                <li key={e.id}>
                  {e.photos.length > 0 ? (
                    <TransitionLink to={`/gallery?branch=${branch.id}#${e.id}`} className="event-row">
                      <span className="text-[0.9375rem] text-slate">{e.dateLabel}</span>
                      <span className="font-serif text-[1.375rem] leading-tight text-navy">{e.title}</span>
                      <span aria-hidden className="event-go">
                        →
                      </span>
                    </TransitionLink>
                  ) : (
                    <div className="event-row">
                      <span className="text-[0.9375rem] text-slate">{e.dateLabel}</span>
                      <span className="font-serif text-[1.375rem] leading-tight text-navy">{e.title}</span>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-8">
              <BranchNotice branch={branch}>
                {`Activities and photographs from ${branch.name} will appear here as the branch publishes them.`}
              </BranchNotice>
            </div>
          )}
        </section>

        {recent.length > 0 && (
          <section aria-labelledby="branch-photos">
            <div className="mb-8 flex flex-wrap items-baseline justify-between gap-4">
              <h2 id="branch-photos" className="text-h2 text-navy">
                Recent photographs
              </h2>
              <TransitionLink to={`/gallery?branch=${branch.id}`} className="link font-medium text-navy">
                See all {media.length} in the gallery
              </TransitionLink>
            </div>
            <MediaWall items={recent} onOpen={(m) => setOpen(recent.indexOf(m))} />
          </section>
        )}

        <p className="border-t pt-8 text-ink-soft">
          Studying in {branch.inCountry} and want to take part? Start with{' '}
          <a href={branch.href} target="_blank" rel="noopener noreferrer" className="link text-navy">
            {branch.name}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          {branch.instagram && (
            <>
              , follow{' '}
              <a
                href={instagramUrl(branch.instagram)}
                target="_blank"
                rel="noopener noreferrer"
                className="link text-navy"
              >
                @{branch.instagram}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>{' '}
              on Instagram
            </>
          )}
          , or write to{' '}
          <a href={`mailto:${site.email}`} className="link text-navy">
            {site.email}
          </a>
          .
        </p>
      </div>
      <Lightbox items={recent} index={open} onChange={setOpen} onClose={close} />
    </>
  )
}

export default function Branch() {
  const { id } = useParams()
  const branch = branchById(id)
  return branch ? <BranchView key={branch.id} branch={branch} /> : <NotFound />
}
