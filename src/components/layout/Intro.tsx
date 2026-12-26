import { useCallback, useEffect, useRef, useState } from 'react'
import body from '@/assets/brand/dove-body.webp'
import wingFar from '@/assets/brand/dove-wing-far.webp'
import wingNear from '@/assets/brand/dove-wing-near.webp'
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
 * The opening: the dove of the IES mark catches a falling length of silk and
 * draws it out to show the Foundation's name, then carries it away and opens
 * the site. The choreography is in lib/flight.ts and the cloth in lib/silk.ts.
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
  const near = useRef<HTMLImageElement>(null)
  const far = useRef<HTMLImageElement>(null)
  const [leaving, setLeaving] = useState(false)
  const [plain, setPlain] = useState(false)

  const release = useCallback(() => document.documentElement.classList.remove(PLAYING), [])
  const skip = useCallback(() => {
    release()
    setLeaving(true)
  }, [release])

  useEffect(() => {
    if (!leaving) return
    const t = window.setTimeout(onDone, 500)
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
    // A fresh canvas per run: a disposed WebGL context cannot be reused.
    const c = document.createElement('canvas')
    c.className = 'opening-silk'
    canvas.current?.replaceWith(c)
    canvas.current = c

    const silk = Silk.create(c)
    if (!silk) setPlain(true)
    let stage = stageFor(window.innerWidth, window.innerHeight)
    let path = flightPath(stage)
    const resize = () => {
      stage = stageFor(window.innerWidth, window.innerHeight)
      path = flightPath(stage)
      silk?.resize(stage.w, stage.h, stage.silkW, stage.silkH)
    }
    resize()
    window.addEventListener('resize', resize)

    let alive = true
    Promise.all(
      ['500 97px "Cormorant Garamond"', '600 97px "Cormorant Garamond"', '500 17px "Instrument Sans"'].map((f) =>
        document.fonts.load(f),
      ),
    )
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
    let catchAt: { x: number; y: number } | null = null

    const gripAt = (lag: number) => {
      const want = t - lag
      for (let i = trail.length - 1; i > 0; i--) if (trail[i].t <= want) return trail[i]
      return trail[0] ?? grip
    }
    const pose = (): SilkPose => ({
      time: t,
      grip,
      gripAt,
      spread: 0.11 + 0.89 * smooth(CUES.catch + 0.1, CUES.drawn, t),
      open: 0.5 + 0.5 * smooth(CUES.catch - 0.4, CUES.catch + 1.7, t),
      follow: t < CUES.catch ? 0 : 0.85 - 0.75 * smooth(CUES.drawn - 1.4, CUES.drawn + 0.4, t) + 0.8 * smooth(CUES.leave, CUES.leave + 0.8, t),
      sweep: -0.35 + 1.8 * smooth(CUES.drawn - 0.5, CUES.leave + 0.3, t),
      opacity: smooth(CUES.silkFalls, CUES.silkFalls + 0.8, t),
    })

    const advance = () => {
      t += STEP
      const p = path(t)
      const q = path(t + STEP)
      dove.update(STEP, (q.x - p.x) / STEP, (q.y - p.y) / STEP, stage, t > CUES.catch)
      const f = dove.feet(p.size)
      const held = { x: p.x + f.x, y: p.y + f.y }
      if (t < CUES.catch) {
        // The silk drifts down, swaying, to exactly where the dove will be.
        catchAt ??= { x: 0.16 * stage.w, y: 0.44 * stage.h + 0.22 * p.size }
        const left = CUES.catch - t
        const k = left / (CUES.catch - CUES.silkFalls)
        const target = {
          x: catchAt.x + Math.sin(left * 2.1) * stage.w * 0.035 * k,
          y: catchAt.y - stage.h * 0.72 * k,
        }
        const near = smooth(CUES.catch - 0.45, CUES.catch, t)
        grip = { x: target.x + (held.x - target.x) * near, y: target.y + (held.y - target.y) * near }
      } else {
        grip = held
      }
      trail.push({ t, x: grip.x, y: grip.y })
      if (trail.length > 120) trail.shift()
      if (t > CUES.silkFalls) silk?.step(STEP, pose())
    }

    const render = () => {
      const p = path(t)
      const el = bird.current
      if (el) {
        const lift = -Math.sin(dove.phase + 0.6) * dove.effort * p.size * 0.018
        el.style.width = `${stage.dove}px`
        el.style.transform = `translate3d(${p.x - stage.dove / 2}px, ${p.y - stage.dove / 2 + lift}px, 0) scale(${(p.size / stage.dove) * dove.flip}, ${p.size / stage.dove}) rotate(${dove.lean}deg)`
      }
      const w = dove.wing
      // Never quite edge-on, where a flat wing would shrink to a line.
      const fold = (y: number) => (Math.abs(y) < 0.2 ? (y < 0 ? -0.2 : 0.2) : y)
      if (near.current) near.current.style.transform = `rotate(${-4 + 10 * w}deg) scaleY(${fold(0.3 + 0.7 * w)})`
      if (far.current) far.current.style.transform = `rotate(${4 - 8 * w}deg) scaleY(${fold(0.32 + 0.68 * w)})`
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
      if (t >= CUES.end || open > 1.35) return onDone()
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    return () => {
      alive = false
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      silk?.dispose()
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
        {plain && <p className="opening-plain font-serif">IES Global Foundation</p>}
        <div ref={bird} className="opening-dove">
          <img ref={far} src={wingFar} alt="" className="dove-far" />
          <img src={body} alt="" />
          <img ref={near} src={wingNear} alt="" className="dove-near" />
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
