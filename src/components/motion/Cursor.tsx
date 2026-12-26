import { useEffect, useRef } from 'react'
import { lerp, onTick, useFinePointer, useMotionOK } from '@/lib/motion'

/**
 * A soft ring that trails the pointer. The system cursor stays visible: this
 * is an accent, not a replacement, so precision and accessibility settings
 * are untouched.
 *
 * Over links and buttons the ring swells; over anything marked
 * `data-cursor="Label"` it fills and shows the label (View, Drag, Open).
 * Mouse and trackpad only, and never under reduced motion.
 */
export function Cursor() {
  const fine = useFinePointer()
  const motion = useMotionOK()
  const ring = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = ring.current
    const text = label.current
    if (!fine || !motion || !el || !text) return

    let tx = -100
    let ty = -100
    let x = tx
    let y = ty
    let shown = false

    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      tx = e.clientX
      ty = e.clientY
      if (!shown) {
        x = tx
        y = ty
        shown = true
        el.dataset.visible = ''
      }
    }
    const over = (e: Event) => {
      const t = e.target as Element | null
      const labelled = t?.closest<HTMLElement>('[data-cursor]')
      const interactive = t?.closest('a, button, summary, [role="button"], input, textarea, select, label')
      if (labelled) {
        el.dataset.state = 'label'
        text.textContent = labelled.dataset.cursor ?? ''
      } else if (interactive) {
        el.dataset.state = interactive.matches('input, textarea, select') ? 'text' : 'hover'
      } else {
        el.dataset.state = ''
      }
    }
    const leave = () => {
      delete el.dataset.visible
      shown = false
    }
    const down = () => el.setAttribute('data-down', '')
    const up = () => el.removeAttribute('data-down')

    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerover', over, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)

    const stop = onTick(() => {
      x = lerp(x, tx, 0.2)
      y = lerp(y, ty, 0.2)
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`
    })

    return () => {
      stop()
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerover', over)
      document.documentElement.removeEventListener('pointerleave', leave)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
    }
  }, [fine, motion])

  if (!fine || !motion) return null
  return (
    <div ref={ring} aria-hidden className="cursor-ring">
      <span className="cursor-dot">
        <span ref={label} className="cursor-label" />
      </span>
    </div>
  )
}
