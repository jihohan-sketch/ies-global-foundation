import { useEffect, useLayoutEffect, useSyncExternalStore, type RefObject } from 'react'

/*
 * MOTION CORE
 *
 * Every scroll- or pointer-linked effect on the site runs off one
 * requestAnimationFrame loop. Scroll and resize only *request* a frame; the
 * frame reads layout once per subscriber and writes styles directly to the
 * DOM, never through React state, so scrolling never re-renders a component.
 *
 * No animation library: the effects here are a few lines of arithmetic each,
 * and a dependency would cost more bytes than all of them together.
 */

type Subscriber = () => void

const subscribers = new Set<Subscriber>()
let queued = false

function flush() {
  queued = false
  subscribers.forEach((fn) => fn())
}

export function requestFrame() {
  if (queued || typeof window === 'undefined') return
  queued = true
  requestAnimationFrame(flush)
}

if (typeof window !== 'undefined') {
  window.addEventListener('scroll', requestFrame, { passive: true })
  window.addEventListener('resize', requestFrame)
}

/** Run `fn` on every frame in which the page scrolled or resized. */
export function onFrame(fn: Subscriber): () => void {
  subscribers.add(fn)
  requestFrame()
  return () => {
    subscribers.delete(fn)
  }
}

/** A continuously running loop, for effects that ease towards a target. */
export function onTick(fn: (dt: number) => boolean | void): () => void {
  let id = 0
  let last = performance.now()
  const loop = (now: number) => {
    const dt = Math.min(64, now - last)
    last = now
    fn(dt)
    id = requestAnimationFrame(loop)
  }
  id = requestAnimationFrame(loop)
  return () => cancelAnimationFrame(id)
}

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/* ------------------------------------------------------------------------ */
/* Media queries as hooks                                                   */
/* ------------------------------------------------------------------------ */

function mediaStore(query: string) {
  return {
    subscribe(cb: () => void) {
      const mql = window.matchMedia(query)
      mql.addEventListener('change', cb)
      return () => mql.removeEventListener('change', cb)
    },
    get: () => window.matchMedia(query).matches,
  }
}

const stores = new Map<string, ReturnType<typeof mediaStore>>()

export function useMediaQuery(query: string): boolean {
  let store = stores.get(query)
  if (!store) {
    store = mediaStore(query)
    stores.set(query, store)
  }
  return useSyncExternalStore(store.subscribe, store.get, () => false)
}

/** True when the visitor has *not* asked for reduced motion. */
export const useMotionOK = () => useMediaQuery('(prefers-reduced-motion: no-preference)')

/** A mouse or trackpad: hover and cursor effects make sense. */
export const useFinePointer = () => useMediaQuery('(hover: hover) and (pointer: fine)')

/* ------------------------------------------------------------------------ */
/* Scroll progress                                                          */
/* ------------------------------------------------------------------------ */

export type ProgressMode =
  /** 0 when the element's top meets the viewport bottom, 1 when its bottom leaves the top. */
  | 'through'
  /** For a tall section with a sticky child: 0 at its top, 1 when its bottom meets the viewport bottom. */
  | 'pin'
  /** 0 when the top meets the viewport bottom, 1 when the top reaches the viewport top. */
  | 'enter'
  /** 0 while the top is at or below the viewport top, 1 once the bottom has passed it. */
  | 'exit'

export function progressOf(el: Element, mode: ProgressMode): number {
  const r = el.getBoundingClientRect()
  const vh = window.innerHeight
  if (mode === 'pin') return clamp(-r.top / Math.max(1, r.height - vh))
  if (mode === 'enter') return clamp((vh - r.top) / vh)
  if (mode === 'exit') return clamp(-r.top / Math.max(1, r.height))
  return clamp((vh - r.top) / (vh + r.height))
}

/**
 * Call `cb` with the element's scroll progress on every scroll frame while
 * `enabled`. The callback writes to the DOM itself.
 */
export function useScrollProgress(
  ref: RefObject<Element | null>,
  cb: (p: number) => void,
  { mode = 'through', enabled = true }: { mode?: ProgressMode; enabled?: boolean } = {},
) {
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || !enabled) return
    return onFrame(() => cb(progressOf(el, mode)))
    // `cb` is deliberately not a dependency: callers pass inline closures that
    // only touch refs.
  }, [ref, mode, enabled]) // eslint-disable-line react-hooks/exhaustive-deps
}

/* ------------------------------------------------------------------------ */
/* Reveal on enter                                                          */
/* ------------------------------------------------------------------------ */

/**
 * Adds `is-in` to every `[data-reveal]` element inside `root` the first time
 * it enters the viewport. The hidden starting state lives in CSS under
 * `.motion-ok`, so without JavaScript (or with reduced motion) nothing is
 * ever hidden.
 */
export function useRevealAll(root: RefObject<HTMLElement | null>, key: unknown) {
  useEffect(() => {
    const el = root.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in')
            io.unobserve(e.target)
          }
        }
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.01 },
    )
    const scan = () =>
      el.querySelectorAll('[data-reveal]:not(.is-in)').forEach((n) => io.observe(n))
    scan()
    // Lazy routes and conditional content mount after the first scan.
    const mo = new MutationObserver(scan)
    mo.observe(el, { childList: true, subtree: true })
    return () => {
      io.disconnect()
      mo.disconnect()
    }
  }, [root, key])
}
