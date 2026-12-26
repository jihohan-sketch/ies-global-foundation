import { useEffect, useRef } from 'react'
import { continuity } from '@/content/home'
import { onTick, useMotionOK } from '@/lib/motion'

/**
 * The four stages of leadership as one oversized line that never ends, run
 * in two rows travelling in opposite directions. It drifts on its own and
 * speeds up a little while the reader scrolls.
 *
 * Purely typographic and decorative (the stages are listed properly in the
 * Continuity section), so it is hidden from assistive technology. Under
 * reduced motion it stands still.
 */
export function Marquee() {
  const rows = useRef<(HTMLDivElement | null)[]>([])
  const motion = useMotionOK()
  const words = continuity.steps.map((s) => s.title)

  useEffect(() => {
    if (!motion) return
    let x = 0
    let lastY = window.scrollY
    let velocity = 0
    return onTick((dt) => {
      const y = window.scrollY
      const dy = y - lastY
      lastY = y
      velocity += (Math.min(Math.abs(dy), 40) * 0.6 - velocity) * 0.05
      x += (0.04 + velocity * 0.012) * dt * 0.1
      rows.current.forEach((row, i) => {
        if (!row) return
        const half = row.scrollWidth / 2
        const pos = ((((i ? -x : x) % half) + half) % half) - half
        row.style.transform = `translate3d(${pos}px, 0, 0)`
      })
    })
  }, [motion])

  const line = (
    <>
      {[...words, ...words].map((w, i) => (
        <span key={i} className="flex items-center gap-[0.5em] pr-[0.5em]">
          {w}
          <span className="marquee-dot" />
        </span>
      ))}
    </>
  )

  return (
    <div aria-hidden className="marquee overflow-hidden border-t bg-paper py-10 md:py-14">
      {[0, 1].map((i) => (
        <div
          key={i}
          ref={(el) => {
            rows.current[i] = el
          }}
          className={`flex w-max font-serif text-[clamp(3rem,9vw,8.5rem)] leading-[1.05] whitespace-nowrap ${
            i ? 'marquee-outline italic' : 'text-navy'
          }`}
        >
          {line}
          {line}
        </div>
      ))}
    </div>
  )
}
