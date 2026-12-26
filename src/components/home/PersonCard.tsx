import { useId, useState, type CSSProperties } from 'react'
import { formatService, type LeadershipProfile } from '@/content/leadership'
import { SIZES, image } from '@/lib/images'
import { initials } from '@/lib/utils'

function Portrait({ person, className }: { person: LeadershipProfile; className: string }) {
  if (!person.photo) return null
  const img = image(person.photo)
  return (
    <img
      src={img.src}
      srcSet={img.srcSet}
      sizes={SIZES.portrait}
      alt={`Portrait of ${person.name}`}
      loading="lazy"
      decoding="async"
      draggable={false}
      className={className}
    />
  )
}

/**
 * A Council or founding profile, in the brief's order: name, current role,
 * former IES leadership, current contribution. Anything not confirmed is
 * simply absent. Further service records open in place, the panel growing to
 * its height rather than snapping.
 *
 * The portrait sits a little desaturated and comes to full colour on hover
 * or focus (on touch screens it is always in full colour).
 */
export function PersonCard({ person, index = 0 }: { person: LeadershipProfile; index?: number }) {
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const [primary, ...more] = person.formerRoles

  return (
    <article
      data-reveal="up"
      style={{ '--d': `${index * 90}ms` } as CSSProperties}
      className="person-card group flex h-full flex-col overflow-hidden rounded-[1.5rem] border bg-paper"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-bone">
        {person.photo ? (
          <Portrait person={person} className="person-photo h-full w-full object-cover object-top" />
        ) : (
          <span
            aria-hidden
            className="flex h-full w-full items-center justify-center font-serif text-[4rem] text-gold-800"
          >
            {initials(person.name)}
          </span>
        )}
        <span aria-hidden className="person-shade" />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h4 className="text-h3 text-navy">{person.name}</h4>
        {person.currentRole && (
          <p className="mt-1.5 text-[0.9375rem] font-medium text-ink-soft">{person.currentRole}</p>
        )}
        {primary && (
          <div className="mt-5 border-t pt-4">
            <p className="label">Former IES leadership</p>
            <p className="mt-1.5 text-[0.9375rem] text-ink-soft">{formatService(primary)}</p>
          </div>
        )}
        {person.contribution && (
          <p className="mt-4 text-[0.9375rem] text-ink-soft">{person.contribution}</p>
        )}
        {more.length > 0 && (
          <div className="mt-auto pt-5">
            <button
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setOpen((v) => !v)}
              className="inline-flex items-center gap-2.5 rounded-full text-[0.875rem] font-medium text-gold-800"
            >
              <span
                aria-hidden
                className="flex h-6 w-6 items-center justify-center rounded-full border border-gold-600 transition-transform duration-500"
                style={{ transform: open ? 'rotate(135deg)' : 'none' }}
              >
                +
              </span>
              {open ? 'Less service history' : 'More service history'}
            </button>
            <div id={panelId} className="disclosure" data-open={open}>
              <div>
                <ul className="space-y-1.5 pt-3 text-[0.9375rem] text-ink-soft" inert={!open}>
                  {more.map((s) => (
                    <li key={s.role}>{formatService(s)}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </article>
  )
}

/** Compact row entry for a current branch president. */
export function RepresentativeItem({ person, index = 0 }: { person: LeadershipProfile; index?: number }) {
  return (
    <li
      data-reveal="up"
      style={{ '--d': `${index * 80}ms` } as CSSProperties}
      className="group flex items-center gap-4"
    >
      <span className="block h-16 w-16 shrink-0 overflow-hidden rounded-full bg-paper ring-1 ring-[var(--rule)] transition-[box-shadow] duration-300 group-hover:ring-2 group-hover:ring-gold-600">
        <Portrait
          person={person}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
      </span>
      <div>
        <p className="font-medium text-navy">{person.name}</p>
        {person.currentRole && <p className="text-[0.875rem] leading-snug text-slate">{person.currentRole}</p>}
      </div>
    </li>
  )
}
