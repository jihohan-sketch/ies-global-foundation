import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { TransitionLink } from '@/components/motion/TransitionLink'
import { branches, pageNav, sectionNav } from '@/content/site'
import { onFrame } from '@/lib/motion'
import { cx } from '@/lib/utils'
import { Logo } from './Logo'

/** Warm the lazily loaded Join page before the click lands. */
const preloadJoin = () => void import('@/pages/Join')

/**
 * Which home-page section is in view: the last one whose top has passed a
 * line a third of the way down the viewport.
 */
function useActiveSection(enabled: boolean) {
  const [active, setActive] = useState<string | null>(null)
  useEffect(() => {
    if (!enabled) {
      setActive(null)
      return
    }
    return onFrame(() => {
      const line = window.innerHeight / 3
      let current: string | null = null
      for (const item of sectionNav) {
        const el = document.getElementById(item.id)
        if (el && el.getBoundingClientRect().top <= line) current = el.id
      }
      setActive((prev) => (prev === current ? prev : current))
    })
  }, [enabled])
  return active
}

/**
 * Hides the header on the way down and returns it on the way up, written
 * straight to the DOM.
 */
function useScrollChrome(header: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    let lastY = window.scrollY
    return onFrame(() => {
      const y = window.scrollY
      const el = header.current
      if (el) {
        const down = y > lastY + 4
        const up = y < lastY - 4
        if (y < 120 || up) el.dataset.hidden = 'false'
        else if (down && !el.contains(document.activeElement)) el.dataset.hidden = 'true'
      }
      lastY = y
    })
  }, [header])
}

/** The pill that slides between section links to mark the current one. */
function useIndicator(list: React.RefObject<HTMLUListElement | null>, active: string | null) {
  const [style, setStyle] = useState<CSSProperties>({ opacity: 0 })
  useLayoutEffect(() => {
    const ul = list.current
    const link = ul?.querySelector<HTMLElement>(`[data-id="${active}"]`)
    if (!ul || !link) {
      setStyle((s) => ({ ...s, opacity: 0 }))
      return
    }
    const place = () =>
      setStyle({
        opacity: 1,
        width: link.offsetWidth,
        transform: `translateX(${link.offsetLeft}px)`,
      })
    place()
    // The links change width when the web font arrives or the window resizes.
    const watch = new ResizeObserver(place)
    watch.observe(ul)
    return () => watch.disconnect()
  }, [list, active])
  return style
}

function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    panel.current?.querySelector<HTMLElement>('a')?.focus()
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      // Keep Tab inside the open menu.
      // The Close button lives in the header, so it is part of the cycle.
      if (e.key === 'Tab' && panel.current) {
        const toggle = document.querySelector<HTMLElement>('.menu-button')
        const items = [
          ...(toggle ? [toggle] : []),
          ...panel.current.querySelectorAll<HTMLElement>('a, button'),
        ]
        const first = items[0]
        const last = items[items.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    window.addEventListener('keydown', key)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', key)
    }
  }, [open, onClose])

  return (
    <div
      ref={panel}
      id="mobile-menu"
      data-ground="dark"
      data-open={open}
      inert={!open}
      className="mobile-menu fixed inset-0 z-50 flex flex-col overflow-y-auto bg-navy-700 px-6 pt-28 pb-10 text-white lg:hidden"
    >
      <nav aria-label="Menu">
        <ul className="space-y-1">
          {sectionNav.map((item, i) => (
            <li key={item.id} className="menu-item" style={{ '--i': i } as CSSProperties}>
              <Link
                to={{ pathname: '/', hash: item.id }}
                onClick={onClose}
                className="block py-1.5 font-semibold tracking-[-0.02em] text-[clamp(1.5rem,4.2svh,2.25rem)] leading-tight"
              >
                {item.label}
              </Link>
            </li>
          ))}
          {[...pageNav, { to: '/join', label: 'Join IES' }].map((item, i) => (
            <li key={item.to} className="menu-item" style={{ '--i': sectionNav.length + i } as CSSProperties}>
              <TransitionLink
                to={item.to}
                onClick={onClose}
                className={cx(
                  'block py-1.5 font-semibold tracking-[-0.02em] text-[clamp(1.5rem,4.2svh,2.25rem)] leading-tight',
                  item.to === '/join' && 'text-gold-300',
                )}
              >
                {item.label}
              </TransitionLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="menu-item mt-6 border-t pt-6 text-[0.9375rem] text-mist" style={{ '--i': 9 } as CSSProperties}>
        <p>National branches</p>
        <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
          {branches.map((b) => (
            <li key={b.id}>
              <TransitionLink to={`/branches/${b.id}`} onClick={onClose} className="link text-paper">
                {b.country}
              </TransitionLink>
            </li>
          ))}
        </ul>
        <TransitionLink to="/contact" onClick={onClose} className="link mt-5 inline-block text-paper">
          Contact the Foundation
        </TransitionLink>
      </div>
    </div>
  )
}

/**
 * Floating header. Desktop: section links and pages with a sliding marker,
 * and the way to join. Phones: the mark and a menu button that opens a full-screen menu.
 */
export function Header() {
  const { pathname, hash } = useLocation()
  const onHome = pathname === '/'
  const active = useActiveSection(onHome)
  const header = useRef<HTMLElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  useScrollChrome(header)
  const here = pathname.startsWith('/branches/')
    ? 'branches'
    : pathname.startsWith('/leadership/')
      ? 'council'
      : (pageNav.find((p) => pathname === p.to || pathname.startsWith(`${p.to}/`))?.to ?? active)
  const indicator = useIndicator(list, here)

  // Close the menu on any navigation.
  useEffect(() => {
    setOpen(false)
  }, [pathname, hash])

  return (
    <>
      <header
        ref={header}
        data-hidden="false"
        className="site-header"
      >
        <div className="container-page">
        <div className="site-bar">
          <TransitionLink to="/" className="relative z-[56] rounded-sm" aria-label="IES Global Foundation, home">
            <Logo />
          </TransitionLink>

          <div className="hidden items-center gap-4 lg:flex">
            <nav aria-label="Sections">
              <ul ref={list} className="relative flex items-center text-[0.9375rem] font-medium">
                <span aria-hidden className="nav-indicator" style={indicator} />
                {sectionNav.map((item) => {
                  const current = here === item.id
                  return (
                    <li key={item.id} data-id={item.id} className="relative flex">
                      <Link
                        to={{ pathname: '/', hash: item.id }}
                        aria-current={current ? (onHome ? 'location' : 'true') : undefined}
                        className={cx(
                          'nav-link inline-flex items-center rounded-full px-3 py-2 transition-colors duration-200 xl:px-3.5',
                          current ? 'text-navy' : 'text-ink-soft hover:text-navy',
                        )}
                      >
                        {item.label}
                      </Link>
                    </li>
                  )
                })}
                {pageNav.map((item) => {
                  const current = here === item.to
                  return (
                    <li key={item.to} data-id={item.to} className="relative flex">
                      <TransitionLink
                        to={item.to}
                        aria-current={current ? 'page' : undefined}
                        className={cx(
                          'nav-link inline-flex items-center rounded-full px-3 py-2 transition-colors duration-200 xl:px-3.5',
                          current ? 'text-navy' : 'text-ink-soft hover:text-navy',
                        )}
                      >
                        {item.label}
                      </TransitionLink>
                    </li>
                  )
                })}
              </ul>
            </nav>
            <TransitionLink
              to="/join"
              onPointerEnter={preloadJoin}
              onFocus={preloadJoin}
              aria-current={pathname === '/join' ? 'page' : undefined}
              className="btn btn-navy"
            >
              <span className="btn-label">Join IES</span>
            </TransitionLink>
          </div>

          <button
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
            className="menu-button relative z-[56] flex h-12 items-center gap-3 rounded-full bg-navy px-5 text-[0.9375rem] text-white font-medium lg:hidden"
            data-open={open}
          >
            <span aria-hidden className="menu-lines">
              <span />
              <span />
            </span>
            {open ? 'Close' : 'Menu'}
          </button>
        </div>
        </div>
      </header>
      <MobileMenu open={open} onClose={close} />
    </>
  )
}
