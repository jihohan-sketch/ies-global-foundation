import { useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Header } from './Header'
import { Footer } from './Footer'
import { Intro } from './Intro'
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
      const id = decodeURIComponent(hash.slice(1))
      const smooth = samePage && !prefersReducedMotion()
      let tries = 0
      let raf = 0
      // The page may still be loading, so look for the target for a moment.
      const go = () => {
        const target = document.getElementById(id)
        if (target) {
          target.scrollIntoView({ behavior: smooth ? 'smooth' : ('instant' as ScrollBehavior) })
          target.focus({ preventScroll: true })
        } else if (tries++ < 120) raf = requestAnimationFrame(go)
      }
      go()
      return () => cancelAnimationFrame(raf)
    }
    if (!samePage) window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })
    // `key` changes on every navigation, so re-clicking the same anchor
    // after scrolling away still scrolls back to it.
  }, [pathname, hash, key])

  return null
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
      {/* Film grain over everything, for the warmth of printed paper. */}
      <div aria-hidden className="grain" />
      <ScrollManager />
      <Header />
      {/* The page sits above the footer and scrolls off it like a lifted sheet. */}
      <main
        id="main"
        ref={main}
        tabIndex={-1}
        className="relative z-10 flex-1 bg-paper shadow-[0_40px_60px_-30px_rgb(14_36_78/0.45)] focus:outline-none"
      >
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
