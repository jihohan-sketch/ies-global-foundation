import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SplitWords } from '@/components/motion/SplitWords'
import { TransitionLink } from '@/components/motion/TransitionLink'
import { JoinForm } from '@/components/sections/JoinForm'
import { PhotoFigure } from '@/components/ui/PhotoFigure'
import { Picture } from '@/components/ui/Picture'
import { eventById } from '@/content/events'
import { metric } from '@/content/impact'
import { about, apply, expect, joinHero, pathways, process, takePart, type PathwayId } from '@/content/join'
import { branchById, branches, instagramUrl, site } from '@/content/site'
import { SIZES } from '@/lib/images'
import { useSeo } from '@/lib/seo'
import { cx, prefersReducedMotion } from '@/lib/utils'

/** Choose a country, choose a reason, and get the right form for the two. */
function Apply() {
  const [params, setParams] = useSearchParams()
  const country = params.get('country')
  const branch = branchById(country ?? undefined) ?? null
  const elsewhere = country === 'elsewhere'
  const pathway = pathways.find((p) => p.id === params.get('as')) ?? pathways[0]
  const [writeHere, setWriteHere] = useState(false)
  const set = (key: string, value: string) =>
    setParams(
      (p) => {
        p.set(key, value)
        return p
      },
      { replace: true, preventScrollReset: true },
    )
  useEffect(() => setWriteHere(false), [country, pathway.id])

  const branchForm = pathway.usesBranchForm ? branch?.applicationUrl : undefined

  return (
    <div className="grid gap-x-20 gap-y-12 lg:grid-cols-[1fr_1.35fr]">
      <div>
        <h2 id="apply-heading" className="text-[clamp(2.5rem,5vw,4.5rem)] leading-none tracking-[-0.02em] text-navy">
          {apply.heading}
        </h2>
        <fieldset className="mt-9">
          <legend className="font-medium text-navy">Where do you live or study?</legend>
          <div className="mt-3 border-t border-[var(--rule-strong)]">
            {[...branches.map((b) => ({ id: b.id as string, label: b.country, crest: b.crest })), { id: 'elsewhere', label: 'Somewhere else', crest: null }].map((c) => (
              <label key={c.id} className="pick">
                <input type="radio" name="join-country" value={c.id} checked={country === c.id} onChange={() => set('country', c.id)} />
                {c.crest ? <img src={c.crest} alt="" width={40} height={40} /> : <span aria-hidden className="h-10 w-10" />}
                <span>{c.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="mt-9">
          <legend className="font-medium text-navy">What brings you here?</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {pathways.map((p) => (
              <label key={p.id} className="pick-pill">
                <input type="radio" name="join-as" value={p.id} checked={pathway.id === p.id} onChange={() => set('as', p.id)} />
                {p.title}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="join-form" aria-live="polite">
        {!branch && !elsewhere ? (
          <p className="font-serif text-[1.75rem] leading-snug text-navy">Choose a country, and the right form will open here.</p>
        ) : branchForm && branch && !writeHere ? (
          <div key={branch.id} className="index-detail">
            <img src={branch.crest} alt="" width={88} height={88} className="h-22 w-22" />
            <h3 className="mt-6 text-h2 text-navy">Sign up with {branch.name}</h3>
            <p className="mt-4 max-w-[32rem] text-ink-soft">
              The branch takes sign-ups on its own Google Form. It asks for your name, your school, where you live, your
              email address, and why you are joining. It is free.
            </p>
            <a href={branchForm} target="_blank" rel="noopener noreferrer" className="btn btn-navy mt-8 px-8 py-5">
              <span className="btn-label">Open the sign-up form</span>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            <p className="mt-8 text-[0.9375rem] text-ink-soft">
              Cannot open Google Forms?{' '}
              <button type="button" onClick={() => setWriteHere(true)} className="link font-medium text-navy">
                Write to us here instead
              </button>
            </p>
          </div>
        ) : (
          <div key={`${country}-${pathway.id}`} className="index-detail">
            <h3 className="text-h3 text-navy">
              {pathway.title}
              {branch && ` with ${branch.name}`}
            </h3>
            <p className="mt-2 mb-8 text-ink-soft">
              {elsewhere
                ? 'IES does not have a branch in your country yet. Write to the Foundation and tell us where you are.'
                : pathway.body}
            </p>
            <JoinForm branch={branch} pathway={pathway.id} />
          </div>
        )}
        <p className="mt-10 border-t pt-5 text-[0.875rem] text-slate">
          {apply.safety} See our{' '}
          <TransitionLink to="/privacy" className="link">
            privacy policy
          </TransitionLink>{' '}
          and{' '}
          <TransitionLink to="/participant-safety" className="link">
            participant safety policy
          </TransitionLink>
          .
        </p>
      </div>
    </div>
  )
}

export default function Join() {
  useSeo({
    title: 'Join IES',
    description:
      'Join IES in Korea, the United States, or the United Kingdom: become a member, start a chapter at your school, or work with us. Free, and open to students without experience.',
    path: '/join',
  })
  const [, setParams] = useSearchParams()
  const applyRef = useRef<HTMLElement>(null)
  const members = metric('members')

  const choose = (id: PathwayId) => {
    setParams(
      (p) => {
        p.set('as', id)
        return p
      },
      { replace: true, preventScrollReset: true },
    )
    applyRef.current?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
    applyRef.current?.focus({ preventScroll: true })
  }

  return (
    <>
      <header data-ground="dark" className="bg-navy text-paper">
        <div className="container-page grid items-center gap-12 py-16 md:py-24 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          <div>
            <SplitWords as="h1" text={joinHero.heading} trigger="load" delay={80} step={90} className="text-[clamp(4rem,10vw,8.5rem)] leading-[0.9] tracking-[-0.035em]" />
            <p className="hero-line hero-line-late text-lead mt-8 max-w-[32rem] text-mist">{joinHero.lead}</p>
            <div className="hero-line hero-line-late mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
              <a href="#apply" className="btn btn-gold px-8 py-5">
                <span className="btn-label">Start here</span>
              </a>
              {members && (
                <p className="text-[0.9375rem] text-mist">
                  {members.display} members in {branches.length} countries
                </p>
              )}
            </div>
          </div>
          <div className="hero-line">
            <PhotoFigure
              photo={joinHero.photo}
              sizes={SIZES.half}
              loading="eager"
              frameClassName="aspect-[4/3] !rounded-[0.375rem]"
              captionClassName="!text-mist"
            />
          </div>
        </div>
      </header>

      <section aria-labelledby="about-heading" className="container-page grid gap-x-20 gap-y-12 py-24 md:py-32 lg:grid-cols-2">
        <div>
          <SplitWords as="h2" id="about-heading" text={about.heading} className="text-h2 text-navy" />
          <div className="mt-6 max-w-[36rem] space-y-5 text-ink-soft">
            {about.body.map((p) => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
          </div>
        </div>
        <dl className="space-y-10">
          {[about.mission, about.vision].map((s, i) => (
            <div key={s.label} data-reveal="up" className="border-t border-[var(--rule-strong)] pt-5">
              <dt className="eyebrow">{s.label}</dt>
              <dd
                className={cx(
                  'mt-3 font-serif text-navy',
                  i === 0 ? 'text-[clamp(2.25rem,4.4vw,4rem)] leading-[1.02] tracking-[-0.02em]' : 'text-[1.625rem] leading-snug',
                )}
              >
                {s.text}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="part-heading" className="bg-bone">
        <div className="container-page py-24 md:py-32">
          <div className="grid gap-4 lg:grid-cols-2 lg:items-end lg:gap-20">
            <SplitWords as="h2" id="part-heading" text={takePart.heading} className="text-h2 text-navy" />
            <p className="max-w-[34rem] text-ink-soft">{takePart.intro}</p>
          </div>
          <ul className="take-part">
            {takePart.items.map((item) => {
              const e = eventById(item.event)
              const photo = e?.photos[item.photo] ?? e?.photos[0]
              return (
                <li key={item.theme} data-reveal="up">
                  {photo && (
                    <div className="take-part-photo">
                      <Picture src={photo.src} alt={photo.alt} sizes={SIZES.half} />
                    </div>
                  )}
                  <div>
                    <h3 className="text-h2 max-w-[14ch] text-navy">{item.title}</h3>
                    <p className="mt-4 max-w-[30rem] text-ink-soft">{item.body}</p>
                    <TransitionLink to={`/events?theme=${item.theme}`} className="link mt-5 inline-block font-medium text-navy">
                      See what has been done
                    </TransitionLink>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      <section aria-labelledby="expect-heading" className="container-page py-24 md:py-32">
        <SplitWords as="h2" id="expect-heading" text={expect.heading} className="text-h2 text-navy" />
        <dl className="mt-10 grid gap-x-12 gap-y-8 md:grid-cols-3">
          {expect.points.map((p) => (
            <div key={p.title} className="border-t border-[var(--rule-strong)] pt-5">
              <dt className="text-h3 font-serif text-navy">{p.title}</dt>
              <dd className="mt-2 text-ink-soft">{p.body}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-10 max-w-[44rem] text-[0.9375rem] text-slate">{expect.note}</p>
      </section>

      <section aria-labelledby="ways-heading" data-ground="dark" className="bg-navy text-paper">
        <div className="container-page py-24 md:py-32">
          <SplitWords as="h2" id="ways-heading" text="Three ways in" className="text-h2" />
          <ul className="mt-12 border-t border-[var(--rule-strong)]">
            {pathways.map((p) => (
              <li key={p.id} className="way">
                <div>
                  <p className="text-[0.9375rem] text-gold-300">{p.who}</p>
                  <h3 className="mt-1 text-[clamp(2rem,3.6vw,3.25rem)] leading-none">{p.title}</h3>
                </div>
                <p className="max-w-[30rem] text-mist">{p.body}</p>
                <button type="button" onClick={() => choose(p.id)} className="btn btn-ghost">
                  <span className="btn-label">{p.action}</span>
                </button>
              </li>
            ))}
          </ul>

          <h2 className="text-h2 mt-28">{process.heading}</h2>
          <ol className="steps" data-reveal="steps">
            {process.steps.map((s, i) => (
              <li key={s.title} style={{ '--i': i } as React.CSSProperties}>
                <span aria-hidden className="steps-dot" />
                <h3 className="text-h3">{s.title}</h3>
                <p className="mt-2 text-[0.9375rem] text-mist">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section ref={applyRef} id="apply" aria-labelledby="apply-heading" tabIndex={-1} className="bg-paper">
        <div className="container-page py-24 md:py-32">
          <Apply />
        </div>
      </section>

      <section aria-labelledby="ask-heading" className="border-t">
        <div className="container-page grid gap-x-20 gap-y-8 py-16 md:py-20 lg:grid-cols-[1fr_1.35fr]">
          <h2 id="ask-heading" className="text-h2 text-navy">
            Rather just ask?
          </h2>
          <div className="text-ink-soft">
            <p>
              Write to{' '}
              <a href={`mailto:${site.email}`} className="link font-medium text-navy">
                {site.email}
              </a>
              , use the{' '}
              <TransitionLink to="/contact" className="link font-medium text-navy">
                contact form
              </TransitionLink>
              , or find your branch:
            </p>
            <ul className="mt-5 flex flex-wrap gap-x-8 gap-y-2">
              {branches.map((b) => (
                <li key={b.id}>
                  <a href={b.instagram ? instagramUrl(b.instagram) : b.website} target="_blank" rel="noopener noreferrer" className="link text-navy">
                    {b.name} {b.instagram ? 'on Instagram' : 'website'}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  )
}
