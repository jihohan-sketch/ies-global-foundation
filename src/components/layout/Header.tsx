import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { TransitionLink } from '@/components/motion/TransitionLink'
import { pageNav, sectionNav } from '@/content/site'
import { useActiveSection, useScrollChrome } from '@/lib/chrome'
import { Logo } from './Logo'
import { Menu } from './Menu'

/** Warm the lazily loaded Join page before the click lands. */
const preloadJoin = () => void import('@/pages/Join')

/** The pale pill that slides between links to mark the current one. */
function useIndicator(list: RefObject<HTMLUListElement | null>, active: string | null) {
  const [style, setStyle] = useState<CSSProperties>({ opacity: 0 })
  useLayoutEffect(() => {
    const ul = list.current
    const link = ul?.querySelector<HTMLElement>(`[data-id="${active}"]`)
    if (!ul || !link) {
      setStyle((s) => ({ ...s, opacity: 0 }))
      return
    }
    const place = () => setStyle({ opacity: 1, width: link.offsetWidth, transform: `translateX(${link.offsetLeft}px)` })
    place()
    // The links change width when the web font arrives or the window resizes.
    const watch = new ResizeObserver(place)
    watch.observe(ul)
    return () => watch.disconnect()
  }, [list, active])
  return style
}

/** A floating white pill; on phones, a menu button opens a full-screen menu. */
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

  useEffect(() => setOpen(false), [pathname, hash])

  return (
    <>
      <header ref={header} data-hidden="false" className="site-header">
        <div className="site-bar">
          <TransitionLink to="/" className="rounded-full" aria-label="IES Global Foundation, home">
            <Logo />
          </TransitionLink>
          <nav aria-label="Main" className="hidden lg:block">
            <ul ref={list} className="relative flex items-center">
              <span aria-hidden className="nav-indicator" style={indicator} />
              {sectionNav.map((item) => (
                <li key={item.id} data-id={item.id} className="relative">
                  <Link
                    to={{ pathname: '/', hash: item.id }}
                    aria-current={here === item.id ? (onHome ? 'location' : 'true') : undefined}
                    className="nav-link"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              {pageNav.map((item) => (
                <li key={item.to} data-id={item.to} className="relative">
                  <TransitionLink to={item.to} aria-current={here === item.to ? 'page' : undefined} className="nav-link">
                    {item.label}
                  </TransitionLink>
                </li>
              ))}
            </ul>
          </nav>
          <TransitionLink
            to="/join"
            onPointerEnter={preloadJoin}
            onFocus={preloadJoin}
            aria-current={pathname === '/join' ? 'page' : undefined}
            className="btn btn-gold"
          >
            <span className="btn-label">Join IES</span>
          </TransitionLink>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
            className="menu-button btn btn-navy gap-3"
            data-open={open}
          >
            <span aria-hidden className="menu-lines">
              <span />
              <span />
            </span>
            {open ? 'Close' : 'Menu'}
          </button>
        </div>
      </header>
      <Menu open={open} onClose={close} />
    </>
  )
}
