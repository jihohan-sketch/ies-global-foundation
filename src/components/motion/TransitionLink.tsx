import { forwardRef, type MouseEvent } from 'react'
import { flushSync } from 'react-dom'
import { Link, useNavigate, type LinkProps } from 'react-router-dom'

/**
 * A router link that changes page inside a View Transition, so the old page
 * lifts away and the new one settles in (styled in index.css). Browsers
 * without the API, modified clicks (new tab, etc.) and reduced motion all
 * fall through to an ordinary navigation.
 *
 * In-page anchors (same path, with a hash) skip the transition: they scroll.
 */
export const TransitionLink = forwardRef<HTMLAnchorElement, LinkProps>(function TransitionLink(
  { onClick, to, ...rest },
  ref,
) {
  const navigate = useNavigate()

  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    if (e.defaultPrevented) return
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    if (!('startViewTransition' in document)) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const target = typeof to === 'string' ? new URL(to, location.href) : null
    const path = typeof to === 'string' ? target!.pathname : (to.pathname ?? location.pathname)
    if (path === location.pathname) return

    e.preventDefault()
    document.startViewTransition(() => {
      flushSync(() => navigate(to))
    })
  }

  return <Link ref={ref} to={to} onClick={handle} {...rest} />
})
