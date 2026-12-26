import { useCallback, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { DragRail } from '@/components/motion/DragRail'
import { Lightbox } from '@/components/motion/Lightbox'
import { SplitWords } from '@/components/motion/SplitWords'
import { reel, type Photo } from '@/content/home'
import { SIZES, image } from '@/lib/images'
import { clamp, onFrame, useMediaQuery, useMotionOK } from '@/lib/motion'

/*
 * Frame shapes, in order. Varying width and vertical offset makes the strip
 * read as a hung exhibition wall rather than a carousel of equal cards.
 */
const SHAPES = [
  { h: 'h-[58vh]', aspect: 'aspect-[4/5]', offset: 'self-end' },
  { h: 'h-[42vh]', aspect: 'aspect-[3/4]', offset: 'self-start' },
  { h: 'h-[46vh]', aspect: 'aspect-[16/10]', offset: 'self-center' },
  { h: 'h-[54vh]', aspect: 'aspect-[4/5]', offset: 'self-end' },
  { h: 'h-[44vh]', aspect: 'aspect-square', offset: 'self-start' },
  { h: 'h-[50vh]', aspect: 'aspect-[5/4]', offset: 'self-center' },
]

function Frame({
  photo,
  index,
  shape,
  onOpen,
  onFocus,
}: {
  photo: Photo
  index: number
  shape?: (typeof SHAPES)[number]
  onOpen: (i: number) => void
  onFocus?: (el: HTMLElement) => void
}) {
  const img = image(photo.src)
  return (
    // On the wall the frame's height is set and its width follows from the
    // aspect ratio; `w-min` keeps the caption to the photograph's width.
    <figure className={shape ? `reel-frame w-min shrink-0 ${shape.offset}` : 'reel-frame'}>
      <button
        type="button"
        onClick={() => onOpen(index)}
        onFocus={(e) => onFocus?.(e.currentTarget)}
        data-cursor="View"
        aria-label={`Open photograph ${index + 1}: ${photo.alt}`}
        className={
          shape
            ? `reel-photo block w-auto overflow-hidden rounded-[1.25rem] bg-bone ${shape.h} ${shape.aspect}`
            : 'reel-photo block aspect-[4/5] w-full overflow-hidden rounded-[1.25rem] bg-bone'
        }
      >
        <img
          src={img.src}
          srcSet={img.srcSet}
          sizes={SIZES.reel}
          alt=""
          loading="lazy"
          decoding="async"
          draggable={false}
          className="reel-img h-full w-full object-cover"
        />
      </button>
      <figcaption className="mt-3 flex gap-3 text-[0.8125rem] leading-snug text-slate">
        <span className="text-gold-800 tabular-nums">{String(index + 1).padStart(2, '0')}</span>
        {photo.caption}
      </figcaption>
    </figure>
  )
}

/**
 * Pinned on wide screens: the section is as tall as the strip is wide, its
 * stage sticks to the viewport, and vertical scrolling slides the strip
 * sideways. Each image also drifts inside its frame against the direction of
 * travel, which is what gives the wall depth.
 */
function PinnedWall({ onOpen }: { onOpen: (i: number) => void }) {
  const section = useRef<HTMLDivElement>(null)
  const strip = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLSpanElement>(null)
  const count = useRef<HTMLSpanElement>(null)
  const [height, setHeight] = useState<number>()

  // The section's height is the distance the strip has to travel, plus one
  // screen to sit in.
  useLayoutEffect(() => {
    const measure = () => {
      const s = strip.current
      if (!s) return
      setHeight(s.scrollWidth - window.innerWidth + window.innerHeight)
    }
    measure()
    const ro = new ResizeObserver(measure)
    if (strip.current) ro.observe(strip.current)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])

  useLayoutEffect(() => {
    return onFrame(() => {
      const el = section.current
      const s = strip.current
      if (!el || !s) return
      const r = el.getBoundingClientRect()
      const travel = s.scrollWidth - window.innerWidth
      const p = clamp(-r.top / Math.max(1, r.height - window.innerHeight))
      s.style.transform = `translate3d(${-p * travel}px, 0, 0)`
      if (bar.current) bar.current.style.transform = `scaleX(${p})`
      const frames = s.querySelectorAll<HTMLElement>('.reel-img')
      frames.forEach((f) => {
        const fr = f.getBoundingClientRect()
        const c = (fr.left + fr.width / 2) / window.innerWidth - 0.5
        f.style.transform = `translate3d(${c * -8}%, 0, 0) scale(1.18)`
      })
      if (count.current) {
        const n = Math.min(reel.photos.length, Math.max(1, Math.round(p * (reel.photos.length - 1)) + 1))
        count.current.textContent = String(n).padStart(2, '0')
      }
    })
  }, [])

  // Keyboard users tab through the photos; move the page so the focused
  // frame is on screen, since the strip is moved by transform.
  const reveal = useCallback((btn: HTMLElement) => {
    const el = section.current
    const s = strip.current
    if (!el || !s) return
    const frame = btn.closest('figure') as HTMLElement
    const travel = s.scrollWidth - window.innerWidth
    const want = clamp((frame.offsetLeft - window.innerWidth * 0.3) / Math.max(1, travel))
    const top = el.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: top + want * (el.offsetHeight - window.innerHeight), behavior: 'instant' as ScrollBehavior })
  }, [])

  return (
    <div ref={section} style={{ height }} className="relative">
      <div className="sticky top-0 flex h-svh flex-col justify-center overflow-hidden">
        <div ref={strip} className="flex h-[72vh] w-max items-stretch gap-[4vw] pr-[8vw] pl-[max(3rem,calc((100vw-76rem)/2+3rem))] will-change-transform">
          <div className="flex w-[30vw] max-w-[28rem] shrink-0 flex-col justify-center">
            <SplitWords as="h2" id="reel-heading" text={reel.heading} className="text-h2 text-navy" />
            <p data-reveal="up" className="mt-5 text-ink-soft">
              {reel.intro}
            </p>
            <p className="mt-10 flex items-center gap-3 text-[0.8125rem] text-slate">
              <span aria-hidden className="reel-hint" />
              Keep scrolling
            </p>
          </div>
          {reel.photos.map((p, i) => (
            <Frame key={p.src} photo={p} index={i} shape={SHAPES[i % SHAPES.length]} onOpen={onOpen} onFocus={reveal} />
          ))}
        </div>
        <div aria-hidden className="container-page mt-8 flex items-center gap-5 text-[0.8125rem] text-slate tabular-nums">
          <span>
            <span ref={count}>01</span> / {String(reel.photos.length).padStart(2, '0')}
          </span>
          <span className="block h-px flex-1 overflow-hidden bg-[var(--rule)]">
            <span ref={bar} className="block h-full w-full origin-left scale-x-0 bg-gold-600" />
          </span>
        </div>
      </div>
    </div>
  )
}

/** Phones, tablets and reduced motion: the same photographs on a swipeable rail. */
function RailWall({ onOpen }: { onOpen: (i: number) => void }) {
  return (
    <div className="py-24">
      <div className="container-page max-w-[40rem]">
        <SplitWords as="h2" id="reel-heading" text={reel.heading} className="text-h2 text-navy" />
        <p data-reveal="up" className="mt-4 text-ink-soft">
          {reel.intro}
        </p>
      </div>
      <DragRail label="Photographs of IES work" className="mt-10">
        {reel.photos.map((p, i) => (
          <li
            key={p.src}
            data-reveal="up"
            style={{ '--d': `${i * 70}ms` } as CSSProperties}
            className="w-[78vw] max-w-[24rem] shrink-0 snap-start"
          >
            <Frame photo={p} index={i} onOpen={onOpen} />
          </li>
        ))}
      </DragRail>
    </div>
  )
}

export function Reel() {
  const motion = useMotionOK()
  const wide = useMediaQuery('(min-width: 64rem) and (min-height: 36rem)')
  const [open, setOpen] = useState<number | null>(null)
  const close = useCallback(() => setOpen(null), [])

  return (
    <section aria-labelledby="reel-heading" className="relative border-t bg-paper">
      {motion && wide ? <PinnedWall onOpen={setOpen} /> : <RailWall onOpen={setOpen} />}
      <Lightbox photos={reel.photos} index={open} onChange={setOpen} onClose={close} />
    </section>
  )
}
