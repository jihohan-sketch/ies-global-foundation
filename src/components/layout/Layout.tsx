import { useEffect, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Header } from './Header'
import { Footer } from './Footer'
import { LogoMark } from './LogoMark'
import { Cursor } from '@/components/motion/Cursor'
import { prefersReducedMotion } from '@/lib/utils'
import { useRevealAll } from '@/lib/motion'

/**
 * Scroll and focus on navigation.
 *
 * An in-page anchor scrolls smoothly (unless reduced motion is requested) and
 * then moves keyboard focus to the section, so the next Tab continues from
 * there. Arriving on a new page starts at the top.
 */
function ScrollManager() {
  const { pathname, hash, key } = useLocation()
  const lastPath = useRef<string | null>(null)

  useEffect(() => {
    const samePage = lastPath.current === pathname
    lastPath.current = pathname

    if (hash) {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)))
      if (target) {
        const smooth = samePage && !prefersReducedMotion()
        target.scrollIntoView({ behavior: smooth ? 'smooth' : ('instant' as ScrollBehavior) })
        if (samePage) target.focus({ preventScroll: true })
        return
      }
    }
    if (!samePage) window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })
    // `key` changes on every navigation, so re-clicking the same anchor
    // after scrolling away still scrolls back to it.
  }, [pathname, hash, key])

  return null
}

const INTRO_KEY = 'ies-intro-seen'

/**
 * A short curtain on the first visit of a session: the IES mark draws, then
 * the navy panel lifts to uncover the page. The page renders underneath from
 * the start, so this never delays content; it is skipped on return visits
 * within the session and under reduced motion.
 */
function Intro() {
  const [show, setShow] = useState(() => {
    if (typeof window === 'undefined' || prefersReducedMotion()) return false
    let first = false
    try {
      first = !sessionStorage.getItem(INTRO_KEY)
    } catch {
      first = false
    }
    // Set before the first paint, so the hero's entrance waits for the
    // curtain. It stays set: removing it later would not replay anything.
    if (first) document.documentElement.classList.add('has-intro')
    return first
  })

  useEffect(() => {
    if (!show) return
    try {
      sessionStorage.setItem(INTRO_KEY, '1')
    } catch {
      /* private mode: show it every time, harmlessly */
    }
    const t = window.setTimeout(() => setShow(false), 1700)
    return () => window.clearTimeout(t)
  }, [show])

  if (!show) return null
  return (
    <div aria-hidden className="intro">
      <div className="intro-inner">
        <LogoMark className="intro-mark h-16 w-16 text-paper" />
        <span className="intro-word font-serif text-[1.375rem] text-paper">IES Global Foundation</span>
      </div>
    </div>
  )
}

export function Layout() {
  const { pathname } = useLocation()
  const main = useRef<HTMLElement>(null)
  useRevealAll(main, pathname)

  // The hidden starting states of revealed elements apply only once this
  // script runs, so a visitor without JavaScript never sees an empty page.
  useEffect(() => {
    const root = document.documentElement
    if (!prefersReducedMotion()) root.classList.add('motion-ok')
    return () => root.classList.remove('motion-ok')
  }, [])

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:bg-navy focus:px-4 focus:py-2 focus:text-paper"
      >
        Skip to content
      </a>
      <Intro />
      <Cursor />
      {/* Film grain over everything, for the warmth of printed paper. */}
      <div aria-hidden className="grain" />
      <ScrollManager />
      <Header />
      {/* The page sits above the footer and scrolls off it like a lifted sheet. */}
      <main
        id="main"
        ref={main}
        tabIndex={-1}
        className="relative z-10 flex-1 bg-paper shadow-[0_40px_60px_-30px_rgb(0_0_0/0.45)] focus:outline-none"
      >
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
