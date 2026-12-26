import { useEffect, useRef } from 'react'
import { useMotionOK } from '@/lib/motion'

/**
 * Slow white, light-blue and gold motes drifting upward behind the hero, like dust in a lit room.
 * They part around the pointer and drift back. Each mote twinkles on its own
 * phase, so the field never reads as a loop.
 *
 * Canvas, a few dozen particles, and it stops drawing whenever the hero is off
 * screen or the tab is hidden. Absent under reduced motion.
 */
export function Ambient({ className }: { className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const motion = useMotionOK()

  useEffect(() => {
    const c = canvas.current
    if (!c || !motion) return
    const ctx = c.getContext('2d')
    if (!ctx) return

    let w = 0
    let h = 0
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const resize = () => {
      const r = c.getBoundingClientRect()
      w = r.width
      h = r.height
      c.width = w * dpr
      c.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    const count = Math.round(Math.min(40, (w * h) / 26000))
    const motes = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.6 + Math.random() * 1.8,
      vy: 0.08 + Math.random() * 0.22,
      vx: (Math.random() - 0.5) * 0.08,
      // Mostly feather white and light blue, with a little gold.
      rgb: ['255, 255, 255', '185, 205, 236', '240, 220, 174'][Math.floor(Math.random() * 3)],
      phase: Math.random() * Math.PI * 2,
      ox: 0,
      oy: 0,
    }))

    const pointer = { x: -9999, y: -9999 }
    const move = (e: PointerEvent) => {
      const r = c.getBoundingClientRect()
      pointer.x = e.clientX - r.left
      pointer.y = e.clientY - r.top
    }
    const leave = () => {
      pointer.x = pointer.y = -9999
    }
    const host = c.parentElement!
    host.addEventListener('pointermove', move)
    host.addEventListener('pointerleave', leave)

    let raf = 0
    let running = false
    let t = 0
    const draw = () => {
      t += 0.016
      ctx.clearRect(0, 0, w, h)
      for (const m of motes) {
        m.y -= m.vy
        m.x += m.vx
        if (m.y < -10) {
          m.y = h + 10
          m.x = Math.random() * w
        }
        // Push away from the pointer within a radius, then ease back.
        const dx = m.x + m.ox - pointer.x
        const dy = m.y + m.oy - pointer.y
        const d2 = dx * dx + dy * dy
        if (d2 < 140 * 140) {
          const f = (1 - Math.sqrt(d2) / 140) * 2.2
          const d = Math.sqrt(d2) || 1
          m.ox += (dx / d) * f
          m.oy += (dy / d) * f
        }
        m.ox *= 0.94
        m.oy *= 0.94
        const a = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(t * 1.3 + m.phase))
        ctx.beginPath()
        ctx.arc(m.x + m.ox, m.y + m.oy, m.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${m.rgb}, ${a})`
        ctx.fill()
      }
      raf = requestAnimationFrame(draw)
    }
    const start = () => {
      if (running) return
      running = true
      raf = requestAnimationFrame(draw)
    }
    const stop = () => {
      running = false
      cancelAnimationFrame(raf)
    }

    const io = new IntersectionObserver(([e]) => (e.isIntersecting && !document.hidden ? start() : stop()))
    io.observe(c)
    const vis = () => (document.hidden ? stop() : start())
    document.addEventListener('visibilitychange', vis)
    const ro = new ResizeObserver(resize)
    ro.observe(c)

    return () => {
      stop()
      io.disconnect()
      ro.disconnect()
      document.removeEventListener('visibilitychange', vis)
      host.removeEventListener('pointermove', move)
      host.removeEventListener('pointerleave', leave)
    }
  }, [motion])

  if (!motion) return null
  return <canvas ref={canvas} aria-hidden className={className} />
}
