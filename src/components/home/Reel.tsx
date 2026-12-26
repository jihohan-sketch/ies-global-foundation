import { useRef } from 'react'
import { reel } from '@/content/home'
import { SIZES } from '@/lib/images'
import { prefersReducedMotion } from '@/lib/utils'
import { PhotoFigure } from '@/components/ui/PhotoFigure'

/**
 * A horizontal reel of photographs. It scrolls natively (touch, trackpad,
 * shift-wheel, keyboard once focused); the buttons are a convenience for
 * mouse users and move by one frame.
 */
export function Reel() {
  const track = useRef<HTMLUListElement>(null)

  const step = (dir: 1 | -1) => {
    const el = track.current
    if (!el) return
    const frame = el.querySelector('li')
    const by = frame ? frame.getBoundingClientRect().width + 20 : el.clientWidth * 0.8
    el.scrollBy({ left: by * dir, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }

  return (
    <section aria-labelledby="reel-heading" className="border-t bg-paper py-20 md:py-28">
      <div className="container-page flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-[40rem]">
          <h2 id="reel-heading" className="text-h2 text-navy">
            {reel.heading}
          </h2>
          <p className="mt-4 text-ink-soft">{reel.intro}</p>
        </div>
        <div className="hidden gap-2 md:flex">
          {([-1, 1] as const).map((dir) => (
            <button
              key={dir}
              type="button"
              onClick={() => step(dir)}
              aria-label={dir < 0 ? 'Previous photographs' : 'Next photographs'}
              aria-controls="reel-track"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--rule-strong)] text-navy transition-colors hover:border-navy hover:bg-navy hover:text-paper"
            >
              <span aria-hidden>{dir < 0 ? '←' : '→'}</span>
            </button>
          ))}
        </div>
      </div>

      <ul
        id="reel-track"
        ref={track}
        tabIndex={0}
        aria-label="Photographs of IES work"
        className="mt-10 flex snap-x snap-mandatory scroll-px-4 gap-5 overflow-x-auto px-4 pb-4 [scrollbar-width:thin] sm:scroll-px-8 sm:px-8 lg:scroll-px-[max(3rem,calc((100vw-76rem)/2+3rem))] lg:px-[max(3rem,calc((100vw-76rem)/2+3rem))]"
      >
        {reel.photos.map((photo) => (
          <li key={photo.src} className="w-[78vw] shrink-0 snap-start sm:w-[24rem] lg:w-[26rem]">
            <PhotoFigure photo={photo} sizes={SIZES.reel} frameClassName="aspect-[4/5]" />
          </li>
        ))}
      </ul>
    </section>
  )
}
