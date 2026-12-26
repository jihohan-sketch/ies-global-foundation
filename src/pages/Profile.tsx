import { useParams } from 'react-router-dom'
import { Portrait, splitRole } from '@/components/home/PersonCard'
import { TransitionLink } from '@/components/motion/TransitionLink'
import { council } from '@/content/home'
import { formatService, profiles, type LeadershipCategory } from '@/content/leadership'
import { branchById } from '@/content/site'
import { useSeo } from '@/lib/seo'
import NotFound from './NotFound'

const GROUP: Record<LeadershipCategory, string> = {
  'council-active': council.heading,
  'council-alumni': council.alumniLabel,
  founding: council.foundingLabel,
  executive: council.executiveLabel,
  'branch-representative': council.branchLabel,
}

function ProfileView({ index }: { index: number }) {
  const person = profiles[index]
  const prev = profiles[(index - 1 + profiles.length) % profiles.length]
  const next = profiles[(index + 1) % profiles.length]
  const branch = branchById(person.branch)
  const [title, organization] = person.currentRole ? splitRole(person.currentRole) : [undefined, undefined]

  useSeo({
    title: person.name,
    description: `${person.name}${person.currentRole ? `, ${person.currentRole}` : `, ${GROUP[person.category]}`}.`,
    path: `/leadership/${person.id}`,
  })

  return (
    <article className="container-page pt-10 pb-24 md:pt-14">
      <TransitionLink to="/#council" className="link text-[0.9375rem] font-medium text-navy">
        <span aria-hidden>← </span>All leadership
      </TransitionLink>

      <div className="mt-10 grid gap-10 md:grid-cols-[minmax(0,22rem)_1fr] md:gap-16 lg:gap-24">
        <Portrait key={person.id} person={person} eager sizes="(max-width: 768px) 90vw, 22rem" className="portrait-large" />
        <div className="md:pt-4">
          <p className="eyebrow">{GROUP[person.category]}</p>
          <h1 className="mt-3 text-[clamp(2.5rem,5vw,4.5rem)] leading-none tracking-[-0.02em] text-navy">
            {person.name}
          </h1>
          {title && (
            <p className="text-lead mt-6 text-navy">
              {title}
              {organization && <span className="block text-ink-soft">{organization}</span>}
            </p>
          )}
          {person.contribution && <p className="mt-6 max-w-[34rem] text-ink-soft">{person.contribution}</p>}

          <dl className="mt-10 max-w-[40rem] border-t">
            {person.formerRoles.length > 0 && (
              <div className="fact">
                <dt>Service with IES</dt>
                <dd>
                  <ul className="space-y-1">
                    {person.formerRoles.map((s) => (
                      <li key={s.role}>{formatService(s)}</li>
                    ))}
                  </ul>
                </dd>
              </div>
            )}
            <div className="fact">
              <dt>{branch ? 'Branch' : 'Organization'}</dt>
              <dd>
                {branch ? (
                  <TransitionLink to={`/branches/${branch.id}`} className="link">
                    {branch.name}
                  </TransitionLink>
                ) : (
                  'IES Global Foundation'
                )}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <nav aria-label="More leadership" className="mt-20 grid gap-4 border-t pt-8 sm:grid-cols-2">
        {[
          { person: prev, label: 'Previous' },
          { person: next, label: 'Next' },
        ].map(({ person: p, label }) => (
          <TransitionLink key={label} to={`/leadership/${p.id}`} className="person person-compact">
            <Portrait person={p} sizes="8rem" />
            <span className="person-text">
              <span className="person-org">{label}</span>
              <span className="person-name">{p.name}</span>
              {p.currentRole && <span className="person-org">{p.currentRole}</span>}
            </span>
          </TransitionLink>
        ))}
      </nav>
    </article>
  )
}

export default function Profile() {
  const { id } = useParams()
  const index = profiles.findIndex((p) => p.id === id)
  return index < 0 ? <NotFound /> : <ProfileView index={index} />
}
