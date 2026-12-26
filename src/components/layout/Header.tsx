import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { sectionNav } from '@/content/site'
import { cx } from '@/lib/utils'
import { Logo } from './Logo'

/**
 * Which home-page section is in view. A section counts as current once its
 * top passes a line a third of the way down the viewport.
 */
function useActiveSection(enabled: boolean) {
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    if (!enabled) {
      setActive(null)
      return
    }
    const targets = sectionNav
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null)

    const observer = new IntersectionObserver(
      () => {
        const line = window.innerHeight / 3
        let current: string | null = null
        for (const el of targets) {
          if (el.getBoundingClientRect().top <= line) current = el.id
        }
        setActive(current)
      },
      { rootMargin: '0px 0px -66% 0px', threshold: [0, 1] },
    )
    targets.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [enabled])

  return active
}

/**
 * Sticky header with the four section anchors and a contact button. On small
 * screens the anchors drop to a second row rather than hiding behind a menu
 * button: there are only four, and they are the whole navigation.
 */
export function Header() {
  const { pathname } = useLocation()
  const active = useActiveSection(pathname === '/')

  return (
    <header
      data-ground="dark"
      className="sticky top-0 z-40 border-b bg-navy text-paper"
    >
      <div className="container-page flex flex-col gap-2 py-3 md:flex-row md:items-center md:justify-between md:gap-6">
        <div className="flex items-center justify-between gap-4">
          <Link to="/" className="rounded-sm" aria-label="IES Global Foundation, home">
            <Logo variant="light" />
          </Link>
          <Link
            to="/contact"
            className="rounded-full border border-[var(--rule-strong)] px-4 py-1.5 text-[0.875rem] font-medium transition-colors hover:border-gold hover:text-gold-300 md:hidden"
          >
            Contact
          </Link>
        </div>
        <div className="flex items-center gap-4">
          <nav aria-label="Sections">
            <ul className="-mx-2 flex flex-wrap items-center gap-x-1 text-[0.875rem] font-medium md:mx-0">
              {sectionNav.map((item) => {
                const current = active === item.id
                return (
                  <li key={item.id}>
                    <Link
                      to={{ pathname: '/', hash: item.id }}
                      aria-current={current ? 'location' : undefined}
                      className={cx(
                        'inline-block rounded-full px-3 py-1.5 transition-colors',
                        current ? 'bg-paper/10 text-gold-300' : 'text-mist hover:text-paper',
                      )}
                    >
                      {'short' in item ? (
                        <>
                          <span className="sm:hidden" aria-hidden>
                            {item.short}
                          </span>
                          <span className="max-sm:sr-only">{item.label}</span>
                        </>
                      ) : (
                        item.label
                      )}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>
          <Link
            to="/contact"
            aria-current={pathname === '/contact' ? 'page' : undefined}
            className="hidden rounded-full bg-gold px-4 py-2 text-[0.875rem] font-semibold text-navy transition-colors hover:bg-gold-300 md:inline-block"
          >
            Contact
          </Link>
        </div>
      </div>
    </header>
  )
}
