import { useEffect, useRef } from 'react'
import { howWeWork } from '@/content/home'
import { onTick, useMotionOK } from '@/lib/motion'

/** Pixels per second at rest. Scrolling adds a little more. */
const SPEED = 130

/**
 * What the Foundation does, as one oversized line that never ends, in two rows
 * travelling in opposite directions.
 *
 * Decorative (the steps are listed properly in "How the Foundation works"), so
 * it is hidden from assistive technology. Under reduced motion it stands still.
 */
export function Marquee() {
  const root = useRef<HTMLDivElement>(null)
  const rows = useRef<(HTMLDivElement | null)[]>([])
  const motion = useMotionOK()
  const words = howWeWork.steps.map((s) => s.title)

  useEffect(() => {
    const el = root.current
    if (!motion || !el) return
    let x = 0
    let lastY = window.scrollY
    let boost = 0
    let stop: (() => void) | null = null
    const run = () =>
      onTick((dt) => {
        const y = window.scrollY
        boost += (Math.min(Math.abs(y - lastY) * 6, 160) - boost) * 0.06
        lastY = y
        x += ((SPEED + boost) * dt) / 1000
        rows.current.forEach((row, i) => {
          if (!row) return
          const half = row.scrollWidth / 2
          const pos = ((((i ? -x : x) % half) + half) % half) - half
          row.style.transform = `translate3d(${pos}px, 0, 0)`
        })
      })
    // Only runs while it can be seen.
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) stop ??= run()
      else {
        stop?.()
        stop = null
      }
    })
    io.observe(el)
    return () => {
      io.disconnect()
      stop?.()
    }
  }, [motion])

  // Four copies: two make up each half of the loop.
  const line = [...words, ...words, ...words, ...words].map((w, i) => (
    <span key={i} className="flex items-center gap-[0.5em] pr-[0.5em]">
      {w}
      <span className="marquee-dot" />
    </span>
  ))

  return (
    <div ref={root} aria-hidden className="marquee overflow-hidden border-t bg-paper py-10 md:py-14">
      {[0, 1].map((i) => (
        <div
          key={i}
          ref={(el) => {
            rows.current[i] = el
          }}
          className={`flex w-max font-serif text-[clamp(2.75rem,7.5vw,7rem)] leading-[1.1] whitespace-nowrap ${
            i ? 'marquee-outline italic' : 'text-navy'
          }`}
        >
          {line}
        </div>
      ))}
    </div>
  )
}
