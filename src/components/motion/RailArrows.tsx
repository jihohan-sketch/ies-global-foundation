import { useEffect, useState, type RefObject } from 'react'
import { prefersReducedMotion } from '@/lib/utils'

/** The scrolling list inside a wrapper, and how far each card is from its start. */
export function railOf(wrap: RefObject<HTMLElement | null>) {
  const ul = wrap.current?.querySelector<HTMLElement>('.rail')
  if (!ul) return null
  const start = ul.getBoundingClientRect().left + parseFloat(getComputedStyle(ul).paddingLeft) - ul.scrollLeft
  return { ul, stops: [...ul.children].map((li) => li.getBoundingClientRect().left - start) }
}

export const slideTo = (ul: HTMLElement, left: number) => ul.scrollTo({ left, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })

/** Previous and next for a horizontal rail, one card at a time. */
export function RailArrows({ wrap, what }: { wrap: RefObject<HTMLElement | null>; what: string }) {
  const [ends, setEnds] = useState({ start: true, end: false })

  useEffect(() => {
    const ul = railOf(wrap)?.ul
    if (!ul) return
    const update = () => {
      const start = ul.scrollLeft < 8
      const end = ul.scrollLeft > ul.scrollWidth - ul.clientWidth - 8
      setEnds((was) => (was.start === start && was.end === end ? was : { start, end }))
    }
    update()
    const size = new ResizeObserver(update)
    size.observe(ul)
    // The cards can change without the rail changing size.
    const cards = new MutationObserver(update)
    cards.observe(ul, { childList: true })
    ul.addEventListener('scroll', update, { passive: true })
    return () => {
      size.disconnect()
      cards.disconnect()
      ul.removeEventListener('scroll', update)
    }
  }, [wrap])

  const step = (dir: 1 | -1) => {
    const rail = railOf(wrap)
    if (!rail) return
    const { ul, stops } = rail
    const to = dir === 1 ? stops.find((s) => s > ul.scrollLeft + 8) : stops.findLast((s) => s < ul.scrollLeft - 8)
    if (to !== undefined) slideTo(ul, to)
  }

  return (
    <div className="flex flex-none gap-2">
      <button type="button" onClick={() => step(-1)} aria-disabled={ends.start} className="round-btn" aria-label={`Previous ${what}`}>←</button>
      <button type="button" onClick={() => step(1)} aria-disabled={ends.end} className="round-btn" aria-label={`More ${what}`}>→</button>
    </div>
  )
}
