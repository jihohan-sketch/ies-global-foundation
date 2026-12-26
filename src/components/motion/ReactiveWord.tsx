import { useEffect, useRef } from 'react'
import { useFinePointer, useMotionOK } from '@/lib/motion'
import { cx } from '@/lib/utils'

/**
 * A line of display type whose letters respond to the pointer: the ones
 * nearest it rise, lean away and light up, falling off smoothly with
 * distance, then settle back when the pointer leaves. Decorative; give it
 * `aria-hidden` context or real text elsewhere.
 */
export function ReactiveWord({
  text,
  className,
  radius = 220,
}: {
  text: string
  className?: string
  radius?: number
}) {
  const root = useRef<HTMLSpanElement>(null)
  const fine = useFinePointer()
  const motion = useMotionOK()

  useEffect(() => {
    const el = root.current
    if (!el || !fine || !motion) return
    const letters = [...el.querySelectorAll<HTMLSpanElement>('[data-l]')]
    let centres: { x: number; y: number }[] = []
    const measure = () => {
      centres = letters.map((l) => {
        const r = l.getBoundingClientRect()
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
      })
    }
    const host = el.closest('footer, section') ?? el
    const move = (e: Event) => {
      const { clientX, clientY } = e as PointerEvent
      if (!centres.length) measure()
      letters.forEach((l, i) => {
        const c = centres[i]
        const dx = clientX - c.x
        const dy = clientY - c.y
        const d = Math.hypot(dx, dy)
        const k = Math.max(0, 1 - d / radius)
        const f = k * k * (3 - 2 * k) // smoothstep
        l.style.setProperty('--k', f.toFixed(3))
      })
    }
    const leave = () => letters.forEach((l) => l.style.setProperty('--k', '0'))
    const invalidate = () => {
      centres = []
    }
    host.addEventListener('pointermove', move)
    host.addEventListener('pointerleave', leave)
    window.addEventListener('scroll', invalidate, { passive: true })
    window.addEventListener('resize', invalidate)
    return () => {
      host.removeEventListener('pointermove', move)
      host.removeEventListener('pointerleave', leave)
      window.removeEventListener('scroll', invalidate)
      window.removeEventListener('resize', invalidate)
    }
  }, [fine, motion, radius])

  return (
    <span ref={root} className={cx('reactive', className)}>
      {text.split('').map((c, i) => (
        <span key={i} data-l className="reactive-l">
          {c === ' ' ? ' ' : c}
        </span>
      ))}
    </span>
  )
}
