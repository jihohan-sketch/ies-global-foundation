import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { SplitWords } from '@/components/motion/SplitWords'
import { council } from '@/content/home'
import {
  councilAlumni,
  councilConfirmed,
  councilMembers,
  executiveTeam,
  foundingLeaders,
  formatService,
  type LeadershipProfile,
} from '@/content/leadership'
import { SIZES, image } from '@/lib/images'
import { lerp, onTick, useFinePointer, useMotionOK } from '@/lib/motion'
import { cx } from '@/lib/utils'
import { Section, SectionHeading } from './Section'

type Row = { group: string; person: LeadershipProfile }

/**
 * Everyone on the roster as one typographic index, grouped. The names are the
 * page: set large, and the one you point at (or focus, or tap) slides forward
 * while the rest recede. On wide screens a tall arched window beside the list
 * shows the selected person, and a small portrait trails the cursor as it
 * moves down the names.
 *
 * Every name is a button that selects; the details for the selected person
 * are in a live region, so keyboard and screen-reader users get the same
 * information as pointer users.
 */
function useRows(): Row[] {
  const groups: [string, LeadershipProfile[]][] = [
    [council.membersLabel, councilMembers],
    [council.foundingLabel, foundingLeaders],
    [council.alumniLabel, councilAlumni],
    [council.executiveLabel, executiveTeam],
  ]
  return groups.flatMap(([group, people]) => people.map((person) => ({ group, person })))
}

function Portrait({ person, className }: { person: LeadershipProfile; className?: string }) {
  if (!person.photo) return null
  const img = image(person.photo)
  return (
    <img
      src={img.src}
      srcSet={img.srcSet}
      sizes={SIZES.portrait}
      alt={`Portrait of ${person.name}`}
      decoding="async"
      draggable={false}
      className={className}
    />
  )
}

function Details({ person }: { person: LeadershipProfile }) {
  return (
    <>
      {person.currentRole && <p className="text-[1rem] font-medium text-navy">{person.currentRole}</p>}
      {person.formerRoles.length > 0 && (
        <div className="mt-4">
          <p className="label">Former IES leadership</p>
          <ul className="mt-1.5 space-y-1 text-[0.9375rem] text-ink-soft">
            {person.formerRoles.map((s) => (
              <li key={s.role}>{formatService(s)}</li>
            ))}
          </ul>
        </div>
      )}
      {person.contribution && <p className="mt-4 text-[0.9375rem] text-ink-soft">{person.contribution}</p>}
    </>
  )
}

/** A portrait that trails the pointer while it is over the list. */
function Follower({ list, person }: { list: React.RefObject<HTMLElement | null>; person: LeadershipProfile | null }) {
  const el = useRef<HTMLDivElement>(null)
  const fine = useFinePointer()
  const motion = useMotionOK()

  useEffect(() => {
    const host = list.current
    const f = el.current
    if (!host || !f || !fine || !motion) return
    let tx = 0
    let ty = 0
    let x = 0
    let y = 0
    let inside = false
    const move = (e: PointerEvent) => {
      tx = e.clientX
      ty = e.clientY
      if (!inside) {
        x = tx
        y = ty
        inside = true
      }
      f.dataset.on = ''
    }
    const leave = () => {
      inside = false
      delete f.dataset.on
    }
    host.addEventListener('pointermove', move)
    host.addEventListener('pointerleave', leave)
    const stop = onTick(() => {
      x = lerp(x, tx, 0.14)
      y = lerp(y, ty, 0.14)
        f.style.transform = `translate3d(${x + 24}px, ${y - 214}px, 0)`
    })
    return () => {
      stop()
      host.removeEventListener('pointermove', move)
      host.removeEventListener('pointerleave', leave)
    }
  }, [list, fine, motion])

  if (!fine || !motion) return null
  return (
    <div ref={el} aria-hidden className="index-follower">
      {person?.photo && <Portrait key={person.id} person={person} className="index-follower-img" />}
    </div>
  )
}

export function Council() {
  const rows = useRows()
  const [selected, setSelected] = useState(0)
  const [hovering, setHovering] = useState(false)
  const list = useRef<HTMLOListElement>(null)
  const current = rows[selected]?.person ?? null

  return (
    <Section id="council" labelledBy="council-heading" flush className="py-24 md:py-32">
      <div className="container-page grid gap-8 lg:grid-cols-[1fr_1.35fr] lg:gap-20">
        <div>
          <SectionHeading id="council-heading">{council.heading}</SectionHeading>
          <p data-reveal="up" className="mt-3 font-serif text-[1.375rem] text-ink-soft italic">
            {council.subtitle}
          </p>
          {!councilConfirmed && (
            <p className="mt-6 inline-flex items-center gap-2.5 rounded-full border border-[var(--rule-strong)] px-3.5 py-1.5 text-[0.8125rem] font-medium text-ink-soft">
              <span aria-hidden className="h-2 w-2 animate-pulse rounded-full bg-gold-600" />
              {council.status}
            </p>
          )}
        </div>
        <div className="max-w-[40rem] space-y-5 text-ink-soft">
          <p data-reveal="up" className="text-lead">
            {council.intro}
          </p>
          <p data-reveal="up" style={{ '--d': '90ms' } as CSSProperties}>
            {council.contribution}
          </p>
        </div>
      </div>

      <div className="container-page mt-20 grid gap-12 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
        <ol
          ref={list}
          aria-label="Leadership index"
          onPointerEnter={() => setHovering(true)}
          onPointerLeave={() => setHovering(false)}
          className={cx('index-list', hovering && 'is-hovering')}
        >
          {rows.map(({ group, person }, i) => {
            const firstOfGroup = i === 0 || rows[i - 1].group !== group
            const active = i === selected
            return (
              <li key={person.id} data-reveal="up" style={{ '--d': `${i * 60}ms` } as CSSProperties}>
                {firstOfGroup && (
                  <p className={cx('label flex items-center gap-3', i > 0 && 'mt-10')}>
                    {group}
                    <span aria-hidden className="h-px flex-1 bg-[var(--rule)]" />
                  </p>
                )}
                <button
                  type="button"
                  aria-pressed={active}
                  aria-controls="index-detail"
                  onPointerEnter={() => setSelected(i)}
                  onFocus={() => setSelected(i)}
                  onClick={() => setSelected(i)}
                  data-cursor="Meet"
                  className={cx('index-row group', active && 'is-active')}
                >
                  <span aria-hidden className="index-arc" />
                  <span className="index-name">{person.name}</span>
                  <span className="index-role">{person.currentRole}</span>
                </button>

                {/* Phones and tablets: the details open under the name. */}
                <div className="disclosure lg:hidden" data-open={active}>
                  <div>
                    <div className="flex gap-5 pt-4 pb-6" inert={!active}>
                      {person.photo && (
                        <span className="block h-28 w-24 shrink-0 overflow-hidden rounded-t-full bg-bone">
                          <Portrait person={person} className="h-full w-full object-cover object-top" />
                        </span>
                      )}
                      <div>
                        <Details person={person} />
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            )
          })}
        </ol>

        {/* Wide screens: an arched window that holds the selected person. */}
        <aside className="hidden lg:block">
          <div className="sticky top-28">
            <div className="arch-window relative aspect-[3/4] overflow-hidden bg-bone">
              {rows.map(({ person }, i) =>
                person.photo ? (
                  <Portrait
                    key={person.id}
                    person={person}
                    className={cx('arch-portrait absolute inset-0 h-full w-full object-cover object-top', i === selected && 'is-active')}
                  />
                ) : null,
              )}
              <span aria-hidden className="arch-sheen" />
            </div>
            <div id="index-detail" aria-live="polite" className="mt-6">
              {current && (
                <div key={current.id} className="index-detail">
                  <p className="font-serif text-[1.75rem] leading-tight text-navy">{current.name}</p>
                  <div className="mt-3">
                    <Details person={current} />
                  </div>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>

      <Follower list={list} person={hovering ? current : null} />

      <div className="container-page mt-24">
        <p className="max-w-[44rem] border-l-2 border-gold-600 pl-6 font-serif text-[1.625rem] leading-snug text-navy md:text-[2rem]">
          <SplitWords text={council.closing} step={25} />
        </p>
      </div>
    </Section>
  )
}
