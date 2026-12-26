import { useRef } from 'react'
import { SplitWords } from '@/components/motion/SplitWords'
import { purpose } from '@/content/home'
import { SIZES, image } from '@/lib/images'
import { useMotionOK, useScrollProgress } from '@/lib/motion'
import { Section } from './Section'

/**
 * The aim, set large, lighting up word by word as it is scrolled through:
 * the reading pace becomes the animation. The section is taller than the
 * screen and the sentence is pinned inside it. Reduced motion gets the
 * sentence at full strength in normal flow.
 */
function ScrubbedStatement({ text }: { text: string }) {
  const wrap = useRef<HTMLDivElement>(null)
  const words = useRef<HTMLSpanElement[]>([])
  const motion = useMotionOK()

  useScrollProgress(
    wrap,
    (p) => {
      const list = words.current
      const lit = p * 1.15 * list.length
      list.forEach((w, i) => {
        w.style.opacity = String(0.16 + 0.84 * Math.min(1, Math.max(0, lit - i)))
      })
    },
    { mode: 'pin', enabled: motion },
  )

  const parts = text.split(' ')
  return (
    <div ref={wrap} className={motion ? 'relative h-[170vh]' : 'relative py-24'}>
      <div className={motion ? 'sticky top-0 flex h-svh items-center' : ''}>
        <p className="container-page font-serif text-[clamp(2rem,4.6vw,4.25rem)] leading-[1.08] tracking-[-0.015em] text-navy">
          <span className="sr-only">{text}</span>
          <span aria-hidden>
            {parts.map((w, i) => (
              <span
                key={i}
                ref={(el) => {
                  if (el) words.current[i] = el
                }}
                className="transition-opacity duration-150"
              >
                {w}
                {i < parts.length - 1 ? ' ' : ''}
              </span>
            ))}
          </span>
        </p>
      </div>
    </div>
  )
}

/**
 * Two photographs layered: a large frame, and a smaller one overlapping its
 * corner. They move at different speeds on scroll, and each image drifts
 * inside its own frame, so the composition has three planes of depth.
 */
function LayeredPhotos() {
  const root = useRef<HTMLDivElement>(null)
  const back = useRef<HTMLDivElement>(null)
  const window_ = useRef<HTMLDivElement>(null)
  const front = useRef<HTMLDivElement>(null)
  const motion = useMotionOK()
  const [wide, tall] = purpose.photos
  const a = image(wide.src)
  const b = image(tall.src)

  useScrollProgress(
    root,
    (p) => {
      const c = p - 0.5
      back.current?.style.setProperty('--py', `${c * 60}px`)
      front.current?.style.setProperty('--py', `${c * -140}px`)
      // The large photo opens from a narrow arched window to its full frame
      // over the first half of its pass through the screen.
      const k = Math.min(1, p / 0.5)
      const e = 1 - (1 - k) * (1 - k) // ease out
      const side = (1 - e) * 26
      const top = (1 - e) * 600 + 20
      const el = window_.current
      if (el) el.style.clipPath = `inset(0 ${side}% 0 ${side}% round ${top}px ${top}px 20px 20px)`
    },
    { enabled: motion },
  )

  return (
    <figure ref={root} className="container-page relative pb-10 md:pb-24">
      <div className="grid md:grid-cols-12">
        <div ref={back} className="parallax md:col-span-9">
          <div ref={window_} className="photo-hover aspect-[16/10] overflow-hidden rounded-[1.25rem] bg-bone">
            <img
              src={a.src}
              srcSet={a.srcSet}
              sizes={SIZES.wide}
              alt={wide.alt}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
        <div
          ref={front}
          data-reveal="clip"
          style={{ '--d': '180ms' } as React.CSSProperties}
          className="parallax relative mt-4 md:col-span-4 md:col-start-9 md:-mt-[52%]"
        >
          <div
            className="photo-hover aspect-[15/16] overflow-hidden rounded-[1.25rem] bg-bone shadow-[0_30px_60px_-30px_rgb(14_36_78/0.55)] ring-8 ring-paper"
          >
            <img
              src={b.src}
              srcSet={b.srcSet}
              sizes={SIZES.card}
              alt={tall.alt}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>
      <figcaption className="mt-4 text-[0.8125rem] text-slate">
        {wide.caption}. {tall.caption}.
      </figcaption>
    </figure>
  )
}

export function Purpose() {
  return (
    <>
      <Section id="purpose" labelledBy="purpose-heading" flush>
        <div className="container-page grid gap-10 pt-24 pb-20 md:pt-32 lg:grid-cols-[1fr_1.35fr] lg:gap-20">
          <div>
            <div className="lg:sticky lg:top-32">
              <SplitWords
                as="h2"
                id="purpose-heading"
                text={purpose.heading}
                className="text-h2 text-navy"
              />
            </div>
          </div>
          <div className="max-w-[40rem] space-y-6 text-[1.125rem] text-ink-soft">
            {purpose.paragraphs.map((p, i) => (
              <p key={p.slice(0, 32)} data-reveal="up" style={{ '--d': `${i * 90}ms` } as React.CSSProperties}>
                {p}
              </p>
            ))}
          </div>
        </div>
        <LayeredPhotos />
        <ScrubbedStatement text={purpose.aim} />
      </Section>
    </>
  )
}
