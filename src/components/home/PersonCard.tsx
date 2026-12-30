import type { CSSProperties } from 'react'
import { TransitionLink } from '@/components/motion/TransitionLink'
import { Picture } from '@/components/ui/Picture'
import type { LeadershipProfile } from '@/content/leadership'
import { SIZES } from '@/lib/images'
import { cx, initials } from '@/lib/utils'

/** Every portrait on the site: the same shape, crop, and ground. */
export function Portrait({
  person,
  className,
  sizes = SIZES.portrait,
  eager,
}: {
  person: LeadershipProfile
  className?: string
  sizes?: string
  eager?: boolean
}) {
  return (
    <span className={cx('portrait', className)}>
      {person.photo ? (
        <Picture src={person.photo} alt={`Portrait of ${person.name}`} sizes={sizes} eager={eager} />
      ) : (
        <span aria-hidden className="font-semibold tracking-[-0.02em] text-[3rem] text-navy">
          {initials(person.name)}
        </span>
      )}
    </span>
  )
}

/** "Director of Technology, IES Global Foundation" → title and organization. */
export function splitRole(role: string): [string, string | undefined] {
  const i = role.lastIndexOf(', IES')
  return i < 0 ? [role, undefined] : [role.slice(0, i), role.slice(i + 2)]
}

/**
 * A leader, as one large link to their profile: portrait, name and position
 * are all inside it, so anywhere on the card can be clicked.
 */
export function PersonCard({
  person,
  index = 0,
  compact = false,
}: {
  person: LeadershipProfile
  index?: number
  compact?: boolean
}) {
  const [title, organization] = person.currentRole
    ? splitRole(person.currentRole)
    : [person.formerRoles[0]?.role, person.formerRoles[0]?.organization]
  return (
    <li data-reveal="up" style={{ '--d': `${index * 80}ms` } as CSSProperties}>
      <TransitionLink to={`/leadership/${person.id}`} className={cx('person', compact && 'person-compact')}>
        <Portrait person={person} sizes={compact ? '8rem' : undefined} />
        <span className="person-text">
          <span className="person-name">{person.name}</span>
          {title && <span className="person-title">{title}</span>}
          {organization && <span className="person-org">{organization}</span>}
          <span className="person-more">
            View profile <span aria-hidden>→</span>
          </span>
        </span>
      </TransitionLink>
    </li>
  )
}
