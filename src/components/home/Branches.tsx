import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import atlas from '@/assets/brand/atlas.svg'
import { TransitionLink } from '@/components/motion/TransitionLink'
import { Picture } from '@/components/ui/Picture'
import { eventMedia, eventsByBranch, phaseOf } from '@/content/events'
import { branchesCopy } from '@/content/home'
import { branchRepresentatives } from '@/content/leadership'
import { storiesByBranch } from '@/content/news'
import { branchById, branches, type Branch, type BranchId } from '@/content/site'
import { countryShapes } from '@/lib/atlas'
import { SIZES } from '@/lib/images'
import { clamp, lerp, onTick, useMotionOK, useScrollProgress } from '@/lib/motion'
import { cx } from '@/lib/utils'
import { Portrait, splitRole } from './PersonCard'
import { Section, SectionHeading } from './Section'

/** The map drawing's own bounds, in map units (see scripts/generate-atlas.mjs). */
const PLANE = { x: -200, y: -60, w: 1440, h: 740 }
/** What the opening view must contain: Alaska to Japan, on wide and narrow stages. */
const WORLD = { x: -168, y: -16, w: 1330, h: 430 }
const WORLD_NARROW = { x: 0, y: 20, w: 1100, h: 330 }

const FLIGHT_MS = 1500

/** A curved route between two branches, bowing upwards. */
const arc = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  `M${a.x} ${a.y} Q${(a.x + b.x) / 2} ${Math.min(a.y, b.y) - Math.abs(a.x - b.x) * 0.16} ${b.x} ${b.y}`

const ROUTES = branches.flatMap((a, i) =>
  branches.slice(i + 1).map((b) => ({ ends: [a.id, b.id] as BranchId[], d: arc(a.map, b.map) })),
)

/** Map point at the centre of the stage's free area, and pixels per map unit. */
interface View {
  x: number
  y: number
  k: number
}

const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)

/**
 * The camera. It flies between views by writing transforms straight to the DOM;
 * a hop from one country to another pulls back on the way so the distance shows.
 */
function useCamera(selected: BranchId | null, animate: boolean) {
  const stage = useRef<HTMLDivElement>(null)
  const plane = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const pins = useRef(new Map<BranchId, HTMLElement>())
  const view = useRef<(View & { cx: number }) | null>(null)
  const from = useRef<BranchId | null>(null)

  const target = useCallback(() => {
    const el = stage.current!
    const W = el.clientWidth
    const H = el.clientHeight
    const wide = W >= 1024
    const box = selected ? branchById(selected)!.map.view : wide ? WORLD : WORLD_NARROW
    // The panel covers the right of a wide stage; aim for the middle of the rest.
    const covered = selected && wide && panel.current ? el.getBoundingClientRect().right - panel.current.getBoundingClientRect().left : 0
    const free = W - covered
    return {
      x: box.x + box.w / 2,
      y: box.y + box.h / 2,
      k: selected ? Math.min(free / box.w, H / box.h) : Math.max(W / box.w, wide ? H / 690 : 0),
      cx: free / 2,
    }
  }, [selected])

  const apply = useCallback((v: View & { cx: number }) => {
    const el = stage.current
    if (!el || !plane.current) return
    view.current = v
    const cy = el.clientHeight / 2
    const at = (x: number, y: number) => [v.cx + (x - v.x) * v.k, cy + (y - v.y) * v.k]
    const [px, py] = at(PLANE.x, PLANE.y)
    plane.current.style.transform = `translate(${px}px, ${py}px) scale(${v.k})`
    plane.current.style.setProperty('--k', String(v.k))
    for (const b of branches) {
      const [x, y] = at(b.map.x, b.map.y)
      const pin = pins.current.get(b.id)
      if (pin) pin.style.transform = `translate(${x}px, ${y}px)`
    }
  }, [])

  useLayoutEffect(() => {
    const start = view.current
    const moving = plane.current!
    const hop = from.current !== null && selected !== null && from.current !== selected
    from.current = selected
    let stop: (() => void) | undefined
    if (!start || !animate) apply(target())
    else {
      const end = target()
      let t = 0
      moving.style.willChange = 'transform'
      stop = onTick((dt) => {
        if (t >= 1) return
        t = Math.min(1, t + dt / FLIGHT_MS)
        const e = ease(t)
        const zoom = lerp(Math.log(start.k), Math.log(end.k), e) - (hop ? Math.sin(Math.PI * e) * 1.3 : 0)
        // Closing in, the camera travels first and zooms last; the reverse going out.
        const travel = hop || end.k === start.k ? e : end.k > start.k ? 1 - (1 - e) ** 2.4 : e ** 2.4
        apply({ x: lerp(start.x, end.x, travel), y: lerp(start.y, end.y, travel), k: Math.exp(zoom), cx: lerp(start.cx, end.cx, e) })
        if (t === 1) {
          // Redrawn at its final size, so the coastline is sharp.
          moving.style.willChange = ''
          stop?.()
        }
      })
    }
    const ro = new ResizeObserver(() => {
      if (!moving.style.willChange) apply(target())
    })
    if (stage.current) ro.observe(stage.current)
    return () => {
      stop?.()
      ro.disconnect()
      moving.style.willChange = ''
    }
  }, [selected, animate, apply, target])

  return { stage, plane, panel, pins }
}

/** What a country's panel shows: whatever its branch has published so far. */
function CountryPanel({ branch }: { branch: Branch }) {
  const leaders = branchRepresentatives.filter((p) => p.branch === branch.id)
  const events = eventsByBranch(branch.id)
  const photographed = events.find((e) => e.photos.length > 0)
  const photos = events.reduce((n, e) => n + eventMedia(e).length, 0)
  const story = storiesByBranch(branch.id)[0]
  const next = events.filter((e) => phaseOf(e) === 'upcoming').at(-1)

  return (
    <div key={branch.id} className="atlas-card">
      {photographed && (
        <TransitionLink to={`/events/${photographed.id}`} className="atlas-photo">
          <Picture src={photographed.photos[0].src} alt={photographed.photos[0].alt} sizes={SIZES.portrait} />
          <span>{photographed.title}</span>
        </TransitionLink>
      )}
      <div className="p-6 md:p-7">
        <div className="flex items-center gap-4">
          <img src={branch.crest} alt="" width={56} height={56} className="h-14 w-14" />
          <div>
            <h3 className="font-serif text-[1.75rem] leading-none text-paper">{branch.name}</h3>
            <p className="mt-1.5 text-[0.875rem] text-gold-300">Established {branch.established}</p>
          </div>
        </div>
        <p className="mt-4 text-[0.9375rem] leading-relaxed text-mist">{branch.intro}</p>

        {leaders.length > 0 && (
          <ul className="mt-5 space-y-3" aria-label={`Leadership of ${branch.name}`}>
            {leaders.map((p) => (
              <li key={p.id}>
                <TransitionLink to={`/leadership/${p.id}`} className="atlas-leader">
                  <Portrait person={p} sizes="3rem" />
                  <span>
                    <span className="block font-medium text-paper">{p.name}</span>
                    {p.currentRole && <span className="block text-[0.8125rem] text-mist">{splitRole(p.currentRole)[0]}</span>}
                  </span>
                </TransitionLink>
              </li>
            ))}
          </ul>
        )}

        <ul className="mt-5 border-t text-[0.9375rem]">
          {next && (
            <li className="border-b py-3">
              <TransitionLink to={`/events/${next.id}`} className="link text-paper">
                Next: {next.title}
              </TransitionLink>
            </li>
          )}
          {story && (
            <li className="border-b py-3">
              <TransitionLink to={`/news/${story.slug}`} className="link text-paper">
                {story.title}
              </TransitionLink>
            </li>
          )}
          {events.length > 0 && (
            <li className="flex flex-wrap gap-x-5 gap-y-1 border-b py-3 text-mist">
              <TransitionLink to={`/events?branch=${branch.id}`} className="link">
                {events.length} {events.length === 1 ? 'activity' : 'activities'}
              </TransitionLink>
              {photos > 0 && (
                <TransitionLink to={`/gallery?branch=${branch.id}`} className="link">
                  {photos} photographs and films
                </TransitionLink>
              )}
            </li>
          )}
        </ul>

        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
          <TransitionLink to={`/branches/${branch.id}`} className="btn btn-gold px-5 py-3">
            <span className="btn-label">Explore {branch.name}</span>
          </TransitionLink>
          <TransitionLink to={`/join?country=${branch.id}#apply`} className="link text-[0.9375rem] font-medium text-paper">
            Join here
          </TransitionLink>
        </div>
      </div>
    </div>
  )
}

/**
 * The three branches on one map. Choosing a country, on the map or by name,
 * flies to it and opens what its branch has published.
 */
export function Branches() {
  const [selected, setSelected] = useState<BranchId | null>(null)
  const [hover, setHover] = useState<BranchId | null>(null)
  const motion = useMotionOK()
  const { stage, plane, panel, pins } = useCamera(selected, motion)
  const branch = selected ? branchById(selected)! : null
  const lit = hover ?? selected

  // The routes draw themselves as the map comes into view.
  useScrollProgress(
    stage,
    (p) => stage.current?.style.setProperty('--draw', String(clamp((p - 0.2) / 0.32))),
    { enabled: motion },
  )

  useEffect(() => {
    if (!selected) return
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setSelected(null)
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [selected])

  const over = (id: BranchId) => ({
    onPointerEnter: () => setHover(id),
    onPointerLeave: () => setHover(null),
  })
  const toggle = (id: BranchId) => setSelected((s) => (s === id ? null : id))

  return (
    <Section id="branches" labelledBy="branches-heading" tone="navy" flush sheet className="overflow-hidden">
      <div className="container-page grid gap-6 pt-24 pb-6 md:pt-32 lg:grid-cols-[1.1fr_1fr] lg:items-end lg:gap-20">
        <SectionHeading id="branches-heading">{branchesCopy.heading}</SectionHeading>
        <p data-reveal="up" className="text-lead text-mist">
          {branchesCopy.intro}
        </p>
      </div>

      <div className="atlas" data-open={selected !== null}>
        <div ref={stage} className="atlas-stage">
          <div ref={plane} className="atlas-plane" style={{ width: PLANE.w, height: PLANE.h }}>
            <img src={atlas} alt="" width={PLANE.w} height={PLANE.h} loading="lazy" draggable={false} />
            <svg viewBox={`${PLANE.x} ${PLANE.y} ${PLANE.w} ${PLANE.h}`} aria-hidden focusable="false">
              {branches.map((b) => (
                <path
                  key={b.id}
                  d={countryShapes[b.id]}
                  onClick={() => toggle(b.id)}
                  {...over(b.id)}
                  className={cx('atlas-country', lit === b.id && 'is-lit', selected && selected !== b.id && 'is-dim')}
                />
              ))}
              {ROUTES.map((r) => (
                <path
                  key={r.d}
                  d={r.d}
                  pathLength={1}
                  className={cx('atlas-route', lit && (r.ends.includes(lit) ? 'is-lit' : 'is-dim'))}
                />
              ))}
            </svg>
          </div>
          {branches.map((b) => (
            <button
              key={b.id}
              ref={(el) => {
                if (el) pins.current.set(b.id, el)
              }}
              type="button"
              aria-pressed={selected === b.id}
              data-branch={b.id}
              aria-label={`${b.country}: show ${b.name}`}
              onClick={() => toggle(b.id)}
              {...over(b.id)}
              className={cx('atlas-pin', lit === b.id && 'is-lit', selected === b.id && 'is-chosen')}
            >
              <span className="atlas-pin-mark">
                <img src={b.crest} alt="" width={64} height={64} />
              </span>
              <span className="atlas-pin-name">{b.country}</span>
            </button>
          ))}
          <button type="button" onClick={() => setSelected(null)} inert={!selected} className="atlas-back">
            <span aria-hidden>←</span> All three countries
          </button>
        </div>

        <div className="atlas-names" role="group" aria-label="Choose a country">
          {branches.map((b) => (
            <button
              key={b.id}
              type="button"
              aria-pressed={selected === b.id}
              onClick={() => toggle(b.id)}
              {...over(b.id)}
              className={cx('atlas-name', lit === b.id && 'is-lit')}
            >
              <span className="atlas-name-country">{b.country}</span>
              <span className="atlas-name-note">{b.summary}</span>
            </button>
          ))}
        </div>

        <div ref={panel} className="atlas-panel" aria-live="polite" inert={!selected}>
          {branch && <CountryPanel branch={branch} />}
        </div>
      </div>
    </Section>
  )
}
