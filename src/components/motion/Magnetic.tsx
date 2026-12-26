import { useEffect, useRef, type ReactNode } from 'react'
import { useFinePointer, useMotionOK } from '@/lib/motion'
import { cx } from '@/lib/utils'

/**
 * Pulls its child gently towards the pointer while the pointer is over it, and
 * springs back on leave. The label inside moves a little further than the
 * shape, which is what makes it read as weight rather than a jitter.
 *
 * Mouse and trackpad only; touch and reduced motion get a still button.
 */
export function Magnetic({
  children,
  strength = 0.28,
  className,
}: {
  children: ReactNode
  strength?: number
  className?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const fine = useFinePointer()
  const motion = useMotionOK()

  useEffect(() => {
    const el = ref.current
    if (!el || !fine || !motion) return
    const target = el.firstElementChild as HTMLElement | null
    if (!target) return

    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const x = e.clientX - (r.left + r.width / 2)
      const y = e.clientY - (r.top + r.height / 2)
      target.style.transition = 'transform 0.18s cubic-bezier(0.22, 1, 0.36, 1)'
      target.style.transform = `translate3d(${x * strength}px, ${y * strength}px, 0)`
      target.style.setProperty('--mx', `${x * strength * 0.45}px`)
      target.style.setProperty('--my', `${y * strength * 0.45}px`)
    }
    const leave = () => {
      target.style.transition = 'transform 0.7s cubic-bezier(0.22, 1.4, 0.36, 1)'
      target.style.transform = ''
      target.style.setProperty('--mx', '0px')
      target.style.setProperty('--my', '0px')
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
      leave()
    }
  }, [fine, motion, strength])

  return (
    <span ref={ref} className={cx('magnetic inline-block', className)}>
      {children}
    </span>
  )
}
