import { useCallback, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { MediaWall } from '@/components/gallery/MediaWall'
import { Lightbox } from '@/components/motion/Lightbox'
import { TransitionLink } from '@/components/motion/TransitionLink'
import { BranchNotice } from '@/components/ui/BranchNotice'
import { Choice } from '@/components/ui/Choice'
import { PageHeader } from '@/components/ui/PageHeader'
import { eventMedia, eventMeta, events, organizationVideos, videoItem, type MediaItem } from '@/content/events'
import { storiesByEvent } from '@/content/news'
import { branchById, branches, site } from '@/content/site'
import { useSeo } from '@/lib/seo'

type Show = 'all' | 'photo' | 'video'
interface Group {
  id: string
  title: string
  meta?: string
  summary?: string
  /** Set when the group is one event, which has a page of its own. */
  eventId?: string
  items: MediaItem[]
}

const SHOW: [Show, string][] = [
  ['all', 'Everything'],
  ['photo', 'Photos'],
  ['video', 'Films'],
]

/**
 * Every photograph and film in events.ts, by branch, by event or by year. The
 * choices live in the address, so a filtered view can be linked to.
 */
export default function Gallery() {
  useSeo({
    title: 'Gallery',
    description:
      'Photographs and films from IES activities in Korea, the United States, and the United Kingdom.',
    path: '/gallery',
  })

  const [params, setParams] = useSearchParams()
  const branch = branchById(params.get('branch') ?? undefined)
  const show = (SHOW.find(([v]) => v === params.get('show'))?.[0] ?? 'all') as Show
  const byYear = params.get('by') === 'year'
  const [open, setOpen] = useState<number | null>(null)

  const set = (key: string, value: string, fallback: string) =>
    setParams(
      (p) => {
        if (value === fallback) p.delete(key)
        else p.set(key, value)
        return p
      },
      { replace: true, preventScrollReset: true },
    )

  const { groups, items } = useMemo(() => {
    const keep = (m: MediaItem) => show === 'all' || m.type === show
    const list = events.filter((e) => !branch || e.branch === branch.id)
    let out: Group[]
    if (byYear) {
      const years = new Map<string, MediaItem[]>()
      for (const e of list) {
        const y = e.date?.slice(0, 4) ?? 'Undated'
        years.set(y, [...(years.get(y) ?? []), ...eventMedia(e)])
      }
      out = [...years]
        .sort(([a], [b]) => (a === 'Undated' ? 1 : b === 'Undated' ? -1 : b.localeCompare(a)))
        .map(([y, m]) => ({ id: `year-${y}`, title: y, items: m.filter(keep) }))
    } else {
      out = list.map((e) => ({
        id: e.id,
        title: e.title,
        meta: eventMeta(e),
        summary: e.summary,
        eventId: e.id,
        items: eventMedia(e).filter(keep),
      }))
    }
    if (!branch)
      out.push({
        id: 'about-ies',
        title: 'About IES',
        meta: 'From the IES YouTube channel',
        items: organizationVideos.map((v) => videoItem(v, 'about-ies')).filter(keep),
      })
    out = out.filter((g) => g.items.length > 0)
    return { groups: out, items: out.flatMap((g) => g.items) }
  }, [branch, show, byYear])

  const close = useCallback(() => setOpen(null), [])
  const count = (id?: string) =>
    events.filter((e) => !id || e.branch === id).reduce((n, e) => n + eventMedia(e).length, 0) +
    (id ? 0 : organizationVideos.length)

  return (
    <div className="pb-28">
      <PageHeader eyebrow="Gallery" title="IES at work">
        <p>Photographs and films from our branches, taken at the events they belong to.</p>
      </PageHeader>

      <div className="gallery-bar">
        <div className="container-page flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-3">
          <Choice
            label="Branch"
            value={branch?.id ?? 'all'}
            onChange={(v) => set('branch', v, 'all')}
            options={[
              ['all', 'All branches', count()],
              ...branches.map((b) => [b.id, b.country, count(b.id)] as const),
            ]}
          />
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <Choice label="Show" value={show} onChange={(v) => set('show', v, 'all')} options={SHOW} />
            <Choice
              label="Arrange by"
              value={byYear ? 'year' : 'event'}
              onChange={(v) => set('by', v, 'event')}
              options={[
                ['event', 'By event'],
                ['year', 'By year'],
              ]}
            />
          </div>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {items.length} {items.length === 1 ? 'item' : 'items'} shown
      </p>

      <div className="container-page mt-14 space-y-20">
        {groups.map((g) => (
          <section key={g.id} id={g.id} aria-labelledby={`${g.id}-title`} tabIndex={-1} className="scroll-mt-2">
            <div className="mb-6 grid gap-x-12 gap-y-3 md:grid-cols-[1fr_1.2fr] md:items-end">
              <div>
                {g.meta && <p className="text-[0.875rem] font-medium text-tint-800">{g.meta}</p>}
                <h2 id={`${g.id}-title`} className="text-h2 mt-1 text-navy">
                  {g.title}
                </h2>
              </div>
              {g.summary && (
                <div className="max-w-[38rem]">
                  <p className="text-ink-soft">{g.summary}</p>
                  {g.eventId && (
                    <p className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-[0.9375rem] font-medium text-navy">
                      <TransitionLink to={`/events/${g.eventId}`} className="link">
                        About this event
                      </TransitionLink>
                      {storiesByEvent(g.eventId).map((s) => (
                        <TransitionLink key={s.slug} to={`/news/${s.slug}`} className="link">
                          Story: {s.title}
                        </TransitionLink>
                      ))}
                    </p>
                  )}
                </div>
              )}
            </div>
            <MediaWall items={g.items} onOpen={(m) => setOpen(items.indexOf(m))} />
          </section>
        ))}
        {groups.length === 0 &&
          (branch && count(branch.id) === 0 ? (
            <BranchNotice branch={branch}>
              {`Photographs from ${branch.name} will appear here as the branch publishes them.`}
            </BranchNotice>
          ) : (
            <p className="border-y py-12 font-semibold tracking-[-0.02em] text-[1.625rem] text-navy">
              Nothing here yet for this combination. Try showing everything.
            </p>
          ))}
        <p className="border-t pt-8 text-ink-soft">
          More films are on the{' '}
          <a href={site.youtube} target="_blank" rel="noopener noreferrer" className="link text-navy">
            IES YouTube channel
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          .
        </p>
      </div>

      <Lightbox items={items} index={open} onChange={setOpen} onClose={close} />
    </div>
  )
}
