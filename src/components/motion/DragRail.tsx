import { useEffect, useRef, type ReactNode } from 'react'
import { onFrame, useFinePointer } from '@/lib/motion'
import { cx } from '@/lib/utils'

/**
 * A horizontal rail. It is a native scroller, so touch, trackpad, shift-wheel
 * and keyboard (arrow keys once focused) all work as the platform intends;
 * on top of that a mouse can grab and throw it, with momentum, and a thin
 * progress line tracks where you are.
 *
 * Children should be `<li>` elements.
 */
export function DragRail({
  children,
  label,
  className,
  itemClassName,
}: {
  children: ReactNode
  label: string
  className?: string
  itemClassName?: string
}) {
  const track = useRef<HTMLUListElement>(null)
  const bar = useRef<HTMLSpanElement>(null)
  const fine = useFinePointer()

  // Progress line.
  useEffect(() => {
    const el = track.current
    if (!el) return
    const update = () => {
      const max = el.scrollWidth - el.clientWidth
      if (bar.current) {
        bar.current.style.transform = `scaleX(${max > 0 ? Math.max(0.08, el.scrollLeft / max) : 1})`
        bar.current.parentElement!.style.opacity = max > 4 ? '1' : '0'
      }
    }
    el.addEventListener('scroll', update, { passive: true })
    const stop = onFrame(update)
    return () => {
      el.removeEventListener('scroll', update)
      stop()
    }
  }, [])

  // Mouse drag with a little inertia. Snap is paused while dragging so the
  // rail follows the hand, then restored to settle on a card.
  useEffect(() => {
    const el = track.current
    if (!el || !fine) return
    let down = false
    let moved = 0
    let startX = 0
    let startLeft = 0
    let lastX = 0
    let v = 0
    let raf = 0

    const pointerdown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return
      down = true
      moved = 0
      startX = lastX = e.clientX
      startLeft = el.scrollLeft
      v = 0
      cancelAnimationFrame(raf)
      el.dataset.dragging = 'true'
    }
    const pointermove = (e: PointerEvent) => {
      if (!down) return
      const dx = e.clientX - startX
      moved = Math.max(moved, Math.abs(dx))
      v = e.clientX - lastX
      lastX = e.clientX
      el.scrollLeft = startLeft - dx
    }
    const release = () => {
      if (!down) return
      down = false
      // Only the click that ends this drag is swallowed, not a later one.
      window.setTimeout(() => (moved = 0))
      const glide = () => {
        v *= 0.92
        el.scrollLeft -= v
        if (Math.abs(v) > 0.5) raf = requestAnimationFrame(glide)
        else delete el.dataset.dragging
      }
      raf = requestAnimationFrame(glide)
    }
    // A drag is not a click: swallow the click that ends a real drag.
    const click = (e: MouseEvent) => {
      if (moved > 6) {
        e.preventDefault()
        e.stopPropagation()
      }
    }
    // Cards are links and pictures, which the browser would otherwise pick up
    // and drag away, ending ours after a few pixels.
    const dragstart = (e: DragEvent) => e.preventDefault()
    el.addEventListener('dragstart', dragstart)
    el.addEventListener('pointerdown', pointerdown)
    window.addEventListener('pointermove', pointermove)
    window.addEventListener('pointerup', release)
    window.addEventListener('pointercancel', release)
    el.addEventListener('click', click, true)
    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener('pointerdown', pointerdown)
      window.removeEventListener('pointermove', pointermove)
      window.removeEventListener('pointerup', release)
      window.removeEventListener('pointercancel', release)
      el.removeEventListener('dragstart', dragstart)
      el.removeEventListener('click', click, true)
    }
  }, [fine])

  return (
    <div className={cx('relative', className)}>
      <ul
        ref={track}
        tabIndex={0}
        aria-label={label}
        className={cx('rail', itemClassName)}
      >
        {children}
      </ul>
      <div aria-hidden className="container-page mt-6 transition-opacity">
        <span className="block h-px w-full max-w-[16rem] overflow-hidden bg-[var(--rule)]">
          <span ref={bar} className="block h-full w-full origin-left bg-gold-600" />
        </span>
      </div>
    </div>
  )
}
