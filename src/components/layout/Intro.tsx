import { useCallback, useEffect, useRef, useState } from 'react'
import body from '@/assets/brand/dove-body.webp'
import wingFar from '@/assets/brand/dove-wing-far.webp'
import wingNear from '@/assets/brand/dove-wing-near.webp'
import { DOVE_VIEW, DovePainter } from '@/lib/dove'
import { CUES, Dove, flightPath, smooth, stageFor } from '@/lib/flight'
import { Silk, type SilkPose } from '@/lib/silk'
import { cx, prefersReducedMotion } from '@/lib/utils'

const INTRO_KEY = 'ies-intro-seen'
const REPLAY = 'ies:replay-opening'
const PLAYING = 'intro-playing'

/** Plays the opening again from anywhere (used by the footer). */
export function replayOpening() {
  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  window.dispatchEvent(new Event(REPLAY))
}

const STEP = 1 / 60

/**
 * The opening: the dove of the IES mark draws out a length of silk to show the
 * Foundation's name, then carries it away and opens the site. The choreography is in lib/flight.ts and the cloth in lib/silk.ts.
 *
 * Once per session. The page renders underneath from the start, so nothing
 * waits for it; Skip, a click, a scroll or Escape ends it, and it never runs
 * under reduced motion.
 */
function Opening({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null)
  const sky = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const bird = useRef<HTMLDivElement>(null)
  const [leaving, setLeaving] = useState(false)
  const [plain, setPlain] = useState(false)

  const release = useCallback(() => document.documentElement.classList.remove(PLAYING), [])
  const skip = useCallback(() => {
    release()
    setLeaving(true)
  }, [release])

  useEffect(() => {
    if (!leaving) return
    const t = window.setTimeout(onDone, 300)
    return () => window.clearTimeout(t)
  }, [leaving, onDone])

  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === 'Escape' && skip()
    const events = ['pointerdown', 'wheel', 'touchmove'] as const
    window.addEventListener('keydown', key)
    events.forEach((e) => window.addEventListener(e, skip, { passive: true }))
    return () => {
      window.removeEventListener('keydown', key)
      events.forEach((e) => window.removeEventListener(e, skip))
    }
  }, [skip])

  useEffect(() => {
    // Counted from before the set-up, which can take a while on a slow device.
    const began = performance.now()
    // A fresh canvas per run: a disposed WebGL context cannot be reused.
    const c = document.createElement('canvas')
    c.className = 'opening-silk'
    canvas.current?.replaceWith(c)
    canvas.current = c

    const b = document.createElement('canvas')
    const painter = DovePainter.create(b, { far: wingFar, body, near: wingNear })
    // Without WebGL the still picture of the dove makes the same flight.
    if (painter) bird.current?.replaceChildren(b)

    const silk = Silk.create(c)
    if (!silk) setPlain(true)
    let stage = stageFor(window.innerWidth, window.innerHeight)
    let path = flightPath(stage)
    const resize = () => {
      stage = stageFor(window.innerWidth, window.innerHeight)
      path = flightPath(stage)
      silk?.resize(stage.w, stage.h, stage.silkW, stage.silkH)
      painter?.resize(stage.dove * DOVE_VIEW * Math.min(2, window.devicePixelRatio || 1))
    }
    resize()
    window.addEventListener('resize', resize)

    let alive = true
    document.fonts
      .load(`600 97px ${getComputedStyle(document.documentElement).getPropertyValue('--sans')}`)
      .then(() => alive && silk?.repaint())
      .catch(() => {})

    const dove = new Dove()
    const trail: { t: number; x: number; y: number }[] = []
    let t = 0
    let owed = 0
    let last = performance.now()
    let raf = 0
    let open = -1
    let slow = 0
    let grip = { x: 0, y: 0 }

    const gripAt = (lag: number) => {
      const want = t - lag
      for (let i = trail.length - 1; i > 0; i--) if (trail[i].t <= want) return trail[i]
      return trail[0] ?? grip
    }
    const pose = (): SilkPose => ({
      time: t,
      grip,
      gripAt,
      spread: 0.11 + 0.89 * smooth(0, CUES.drawn, t),
      open: 0.5 + 0.5 * smooth(0, CUES.drawn, t),
      follow: 0.85 - 0.75 * smooth(0.2, CUES.drawn, t) + 0.8 * smooth(CUES.leave, CUES.leave + 0.4, t),
      sweep: -0.35 + 1.8 * smooth(CUES.drawn - 0.3, CUES.leave + 0.2, t),
      opacity: smooth(0, 0.2, t),
    })

    const advance = () => {
      t += STEP
      const p = path(t)
      const q = path(t + STEP)
      dove.update(STEP, (q.x - p.x) / STEP, (q.y - p.y) / STEP, stage, true)
      const f = dove.feet(p.size)
      grip = { x: p.x + f.x, y: p.y + f.y + dove.heave * p.size }
      trail.push({ t, x: grip.x, y: grip.y })
      if (trail.length > 120) trail.shift()
      silk?.step(STEP, pose())
    }

    const render = () => {
      const p = path(t)
      const el = bird.current
      if (el) {
        const k = p.size / stage.dove
        const pose = painter ? `scale(${k})` : `scale(${k * dove.flip}, ${k}) rotate(${dove.lean}deg)`
        el.style.width = `${stage.dove}px`
        el.style.transform = `translate3d(${p.x - stage.dove / 2}px, ${p.y - stage.dove / 2 + dove.heave * p.size}px, 0) ${pose}`
      }
      painter?.draw(dove)
      silk?.draw(pose())

      // The curtain opens behind the free end of the silk as it leaves.
      if (t > CUES.leave) {
        const tail = silk && !plain ? silk.tail() : p.x - stage.silkW
        const edge = Math.max(tail / stage.w, -0.3 + ((t - CUES.leave) / (CUES.end - CUES.leave)) * 1.7)
        if (open < 0) release()
        open = Math.max(open, edge)
        sky.current?.style.setProperty('--open', `${open * 100}%`)
        root.current?.toggleAttribute('data-open', true)
      }
    }

    const frame = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      slow = dt > 0.03 ? slow + 1 : Math.max(0, slow - 1)
      if (slow > 24) silk?.economize()
      owed += dt
      while (owed >= STEP) {
        advance()
        owed -= STEP
      }
      render()
      // The clock on the wall wins on a slow device, so it never overstays.
      if (t >= CUES.end || open > 1.35 || now - began > 2100) return onDone()
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    return () => {
      alive = false
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      silk?.dispose()
      painter?.dispose()
    }
    // Runs once per showing; `plain` only changes on the first frame.
  }, [onDone, release]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div ref={root} className={cx('opening', leaving && 'is-leaving')}>
      <div aria-hidden>
        <div ref={sky} className="opening-sky">
          <span className="opening-cloud opening-cloud-a" />
          <span className="opening-cloud opening-cloud-b" />
          <span className="opening-light" />
        </div>
        <canvas ref={canvas} className="opening-silk" />
        {plain && <p className="opening-plain font-semibold tracking-[-0.02em]">IES Global Foundation</p>}
        <div ref={bird} className="opening-dove">
          <img src={wingFar} alt="" />
          <img src={body} alt="" />
          <img src={wingNear} alt="" />
        </div>
      </div>
      <button type="button" onClick={skip} className="opening-skip">
        Skip
      </button>
    </div>
  )
}

export function Intro() {
  const [run, setRun] = useState(() => {
    if (typeof window === 'undefined' || prefersReducedMotion()) return 0
    let first = false
    try {
      first = !sessionStorage.getItem(INTRO_KEY)
    } catch {
      first = false
    }
    // Set before the first paint: the hero's entrance holds until the curtain
    // opens (see `.intro-playing` in index.css).
    if (first) document.documentElement.classList.add(PLAYING)
    return first ? 1 : 0
  })

  useEffect(() => {
    try {
      sessionStorage.setItem(INTRO_KEY, '1')
    } catch {
      /* private mode: it plays every time, harmlessly */
    }
    const replay = () => !prefersReducedMotion() && setRun((n) => Math.abs(n) + 1)
    window.addEventListener(REPLAY, replay)
    return () => window.removeEventListener(REPLAY, replay)
  }, [])

  const done = useCallback(() => {
    document.documentElement.classList.remove(PLAYING)
    // Negative: finished, but remember the count so a replay remounts.
    setRun((n) => -Math.abs(n))
  }, [])

  return run > 0 ? <Opening key={run} onDone={done} /> : null
}
