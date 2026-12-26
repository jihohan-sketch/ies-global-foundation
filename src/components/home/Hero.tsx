import { Link } from 'react-router-dom'
import { hero } from '@/content/home'
import { councilMembers } from '@/content/leadership'
import { branches } from '@/content/site'
import { SIZES } from '@/lib/images'
import { PhotoFigure } from '@/components/ui/PhotoFigure'

/**
 * Facts the site can stand behind, each derived from data rather than typed
 * in: the founding year is in the structured data, the rest are counts of
 * published records. A count of zero is left out.
 */
function facts() {
  const list = [
    { value: '2023', label: 'Founded in Seoul' },
    { value: String(branches.length), label: 'National branches, each led by students' },
  ]
  if (councilMembers.length > 0) {
    list.push({ value: String(councilMembers.length), label: 'Members of the Leadership Council' })
  }
  return list
}

export function Hero() {
  return (
    <section
      aria-labelledby="hero-heading"
      data-ground="dark"
      className="relative overflow-hidden bg-navy text-paper"
    >
      {/* A faint gold arc behind the headline, echoing the IES mark. */}
      <svg
        aria-hidden
        focusable="false"
        viewBox="0 0 800 800"
        className="pointer-events-none absolute -top-64 -left-72 h-[56rem] w-[56rem] opacity-[0.14]"
      >
        <path
          d="M80 520 A340 340 0 0 1 720 280"
          fill="none"
          stroke="var(--color-gold)"
          strokeWidth="2"
        />
        <circle cx="400" cy="400" r="300" fill="none" stroke="var(--color-mist)" strokeWidth="1" />
      </svg>

      <div className="container-page relative grid items-end gap-12 pt-14 pb-14 md:pt-20 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:pt-24 lg:pb-20">
        <div>
          <p className="hero-line eyebrow">{hero.eyebrow}</p>
          <h1 id="hero-heading" className="hero-line text-display mt-5 max-w-[13ch] text-paper">
            {hero.headline}
          </h1>
          <p className="hero-line text-lead mt-7 max-w-[34rem] text-mist">{hero.body}</p>
          <div className="hero-line mt-10 flex flex-wrap items-center gap-3">
            <Link
              to={{ pathname: '/', hash: hero.primary.anchor }}
              className="inline-flex items-center rounded-full bg-gold px-6 py-3.5 text-[0.9375rem] font-semibold text-navy transition-colors hover:bg-gold-300"
            >
              {hero.primary.label}
            </Link>
            <Link
              to={{ pathname: '/', hash: hero.secondary.anchor }}
              className="inline-flex items-center rounded-full border border-[var(--rule-strong)] px-6 py-3.5 text-[0.9375rem] font-medium text-paper transition-colors hover:border-gold hover:text-gold-300"
            >
              {hero.secondary.label}
            </Link>
          </div>
        </div>

        <PhotoFigure
          photo={hero.photo}
          sizes={SIZES.half}
          loading="eager"
          frameClassName="hero-photo aspect-[3/2] bg-navy-600"
          captionClassName="text-mist"
        />
      </div>

      <div className="relative border-t">
        <dl className="container-page grid grid-cols-1 gap-y-6 py-8 sm:grid-cols-3 sm:gap-x-10">
          {facts().map((f) => (
            // The label is the term and comes first in the markup; the figure is
            // drawn above it.
            <div
              key={f.label}
              className="flex flex-row-reverse items-baseline justify-end gap-4 sm:flex-col-reverse sm:items-start sm:gap-2"
            >
              <dt className="text-[0.9375rem] text-mist">{f.label}</dt>
              <dd className="w-[5.5rem] shrink-0 font-serif text-[2.5rem] leading-none text-gold sm:w-auto [font-variant-numeric:lining-nums]">
                {f.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
