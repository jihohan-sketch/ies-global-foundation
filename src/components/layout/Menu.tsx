import { useEffect, useRef, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { TransitionLink } from '@/components/motion/TransitionLink'
import { branches, pageNav, sectionNav } from '@/content/site'

/** The full-screen menu. Keeps the keyboard inside while it is open. */
export function Menu({ open, onClose }: { open: boolean; onClose: () => void }) {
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
      className="mobile-menu"
    >
      <nav aria-label="Menu">
        <ul className="menu-list">
          {sectionNav.map((item, i) => (
            <li key={item.id} className="menu-item" style={{ '--i': i } as CSSProperties}>
              <Link
                to={{ pathname: '/', hash: item.id }}
                onClick={onClose}
                className="menu-link"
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
                className="menu-link"
              >
                {item.label}
              </TransitionLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="menu-item mt-6 border-t pt-6 text-[0.9375rem]" style={{ '--i': 9 } as CSSProperties}>
        <p>National branches</p>
        <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
          {branches.map((b) => (
            <li key={b.id}>
              <TransitionLink to={`/branches/${b.id}`} onClick={onClose} className="link">
                {b.country}
              </TransitionLink>
            </li>
          ))}
        </ul>
        <TransitionLink to="/contact" onClick={onClose} className="link mt-5 inline-block">
          Contact the Foundation
        </TransitionLink>
      </div>
    </div>
  )
}
