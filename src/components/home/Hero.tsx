import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Ambient } from '@/components/motion/Ambient'
import { Magnetic } from '@/components/motion/Magnetic'
import { Odometer } from '@/components/motion/Odometer'
import { SplitWords } from '@/components/motion/SplitWords'
import { hero } from '@/content/home'
import { councilMembers } from '@/content/leadership'
import { branches } from '@/content/site'
import { SIZES, image } from '@/lib/images'
import { useFinePointer, useMotionOK, useScrollProgress } from '@/lib/motion'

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
  const section = useRef<HTMLElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const img = useRef<HTMLImageElement>(null)
  const copy = useRef<HTMLDivElement>(null)
  const headline = useRef<HTMLDivElement>(null)
  const arc = useRef<SVGSVGElement>(null)
  const motion = useMotionOK()
  const fine = useFinePointer()
  const photo = image(hero.photo.src)

  // Scroll: the copy drifts up faster than the photo, the photo's image sinks
  // inside its frame, and the arc turns. Three speeds read as depth.
  useScrollProgress(
    section,
    (t) => {
      if (copy.current) {
        copy.current.style.transform = `translate3d(0, ${t * -80}px, 0)`
        copy.current.style.opacity = String(1 - Math.min(1, Math.max(0, t - 0.25) * 2.4))
      }
      if (img.current) img.current.style.setProperty('--py', `${t * 60}px`)
      if (frame.current) frame.current.style.setProperty('--ps', String(1 - t * 0.05))
      if (arc.current) arc.current.style.transform = `rotate(${t * 15}deg)`
    },
    { mode: 'exit', enabled: motion },
  )

  // Pointer: the photo leans a few degrees towards the cursor.
  useEffect(() => {
    const el = section.current
    const f = frame.current
    if (!el || !f || !fine || !motion) return
    const h = headline.current
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width - 0.5
      const y = (e.clientY - r.top) / r.height - 0.5
      f.style.setProperty('--rx', `${y * -2}deg`)
      f.style.setProperty('--ry', `${x * 3}deg`)
      // Words sit at three depths and drift with the pointer by depth.
      h?.style.setProperty('--px', `${x * -6}px`)
      h?.style.setProperty('--py', `${y * -4}px`)
    }
    const leave = () => {
      f.style.setProperty('--rx', '0deg')
      f.style.setProperty('--ry', '0deg')
      h?.style.setProperty('--px', '0px')
      h?.style.setProperty('--py', '0px')
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
    }
  }, [fine, motion])

  return (
    <section
      ref={section}
      aria-labelledby="hero-heading"
      data-ground="dark"
      className="hero relative overflow-hidden bg-navy text-paper"
    >
      <div aria-hidden className="hero-grain" />
      <Ambient className="pointer-events-none absolute inset-0 h-full w-full" />
      <svg
        ref={arc}
        aria-hidden
        focusable="false"
        viewBox="0 0 800 800"
        className="pointer-events-none absolute -top-64 -left-72 h-[56rem] w-[56rem] origin-center opacity-[0.16]"
      >
        <path
          className="hero-arc"
          d="M80 520 A340 340 0 0 1 720 280"
          fill="none"
          stroke="var(--color-gold)"
          strokeWidth="2"
        />
        <circle cx="400" cy="400" r="300" fill="none" stroke="var(--color-mist)" strokeWidth="1" />
      </svg>

      <div className="container-page relative grid min-h-[calc(100svh-4.5rem)] items-center gap-12 pt-14 pb-12 md:pt-16 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
        <div ref={copy} className="will-change-transform">
          <p className="hero-line eyebrow">{hero.eyebrow}</p>
          <div ref={headline} className="hero-headline">
            <SplitWords
              as="h1"
              id="hero-heading"
              text={hero.headline}
              trigger="load"
              by="chars"
              delay={120}
              step={28}
              className="text-display mt-5 max-w-[13ch] text-paper"
            />
          </div>
          <p className="hero-line hero-line-late text-lead mt-7 max-w-[34rem] text-mist">{hero.body}</p>
          <div className="hero-line hero-line-late mt-10 flex flex-wrap items-center gap-3">
            <Magnetic>
              <Link to={{ pathname: '/', hash: hero.primary.anchor }} className="btn btn-gold">
                <span className="btn-label">{hero.primary.label}</span>
              </Link>
            </Magnetic>
            <Magnetic>
              <Link to={{ pathname: '/', hash: hero.secondary.anchor }} className="btn btn-ghost">
                <span className="btn-label">{hero.secondary.label}</span>
              </Link>
            </Magnetic>
          </div>
        </div>

        <figure className="hero-figure [perspective:1200px]">
          <div ref={frame} className="hero-photo-frame">
            <div className="hero-photo arch aspect-[4/3] overflow-hidden bg-navy-600">
              <img
                ref={img}
                src={photo.src}
                srcSet={photo.srcSet}
                sizes={SIZES.half}
                alt={hero.photo.alt}
                fetchPriority="high"
                decoding="async"
                className="hero-img h-full w-full object-cover"
              />
            </div>
          </div>
          <figcaption className="hero-line hero-line-late mt-3 text-[0.8125rem] text-mist">
            {hero.photo.caption}
          </figcaption>
        </figure>
      </div>

      <div className="relative border-t">
        <div className="container-page flex flex-wrap items-end justify-between gap-y-6 py-8">
          <dl className="grid w-full grid-cols-1 gap-y-5 sm:w-auto sm:grid-cols-3 sm:gap-x-14">
            {facts().map((f) => (
              // The label is the term and comes first in the markup; the
              // figure is drawn above it.
              <div
                key={f.label}
                className="flex flex-row-reverse items-baseline justify-end gap-4 sm:flex-col-reverse sm:items-start sm:gap-2"
              >
                <dt className="max-w-[14rem] text-[0.9375rem] text-mist">{f.label}</dt>
                <dd className="w-[5.5rem] shrink-0 font-serif text-[2.75rem] leading-none text-gold sm:w-auto">
                  <Odometer value={f.value} />
                </dd>
              </div>
            ))}
          </dl>
          <Link
            to={{ pathname: '/', hash: 'purpose' }}
            className="scroll-cue hidden items-center gap-3 text-[0.8125rem] text-mist lg:flex"
          >
            <span className="scroll-cue-line" aria-hidden />
            Scroll to read
          </Link>
        </div>
      </div>
    </section>
  )
}
