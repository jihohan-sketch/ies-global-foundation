import { council } from '@/content/home'
import {
  branchRepresentatives,
  councilAlumni,
  councilConfirmed,
  councilMembers,
  executiveTeam,
  foundingLeaders,
  type LeadershipProfile,
} from '@/content/leadership'
import { branches } from '@/content/site'
import { PersonCard } from './PersonCard'
import { Section, SectionHeading } from './Section'

function Roster({ label, people }: { label: string; people: LeadershipProfile[] }) {
  if (people.length === 0) return null
  return (
    <div className="mt-16">
      <h3 className="roster-label">{label}</h3>
      <ul className="mt-8 grid grid-cols-2 gap-x-5 gap-y-12 lg:grid-cols-4 lg:gap-x-8">
        {people.map((p, i) => (
          <PersonCard key={p.id} person={p} index={i} />
        ))}
      </ul>
    </div>
  )
}

/**
 * The leadership page of the site: the Council in full portraits, then the
 * executive team, then the leaders of each national branch, country by country.
 * Everyone opens to a profile of their own at /leadership/<id>.
 */
export function Council() {
  return (
    <Section id="council" labelledBy="council-heading">
      <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div>
          <SectionHeading id="council-heading">{council.heading}</SectionHeading>
          <p data-reveal="up" className="mt-3 text-lead text-ink-soft">
            {council.subtitle}
          </p>
          {!councilConfirmed && <p className="mt-6 font-medium text-ink-soft">{council.status}</p>}
        </div>
        <div data-reveal="up" className="max-w-[38rem] space-y-4 text-ink-soft">
          <p>{council.intro}</p>
          <p>{council.contribution}</p>
        </div>
      </div>

      <Roster label={council.membersLabel} people={councilMembers} />
      <Roster label={council.foundingLabel} people={foundingLeaders} />
      <Roster label={council.alumniLabel} people={councilAlumni} />

      <div className="mt-20 grid gap-x-8 gap-y-14 lg:grid-cols-4">
        {executiveTeam.length > 0 && (
          <div>
            <h3 className="roster-label">{council.executiveLabel}</h3>
            <ul className="mt-6 space-y-3">
              {executiveTeam.map((p, i) => (
                <PersonCard key={p.id} person={p} index={i} compact />
              ))}
            </ul>
          </div>
        )}
        <div className="lg:col-span-3">
          <h3 className="roster-label">{council.branchLabel}</h3>
          <div className="mt-6 grid gap-x-8 gap-y-10 md:grid-cols-3">
            {branches.map((b) => {
              const people = branchRepresentatives.filter((p) => p.branch === b.id)
              return (
                <div key={b.id}>
                  <h4 className="flex items-center gap-3 font-sans text-[0.9375rem] font-semibold text-navy">
                    <img src={b.crest} alt="" width={32} height={32} loading="lazy" className="h-8 w-8" />
                    {b.country}
                  </h4>
                  {people.length > 0 ? (
                    <ul className="mt-4 space-y-3">
                      {people.map((p, i) => (
                        <PersonCard key={p.id} person={p} index={i} compact />
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-4 text-[0.9375rem] text-slate">To be announced.</p>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </Section>
  )
}
