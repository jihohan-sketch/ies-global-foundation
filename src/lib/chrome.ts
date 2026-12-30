import { useEffect, useState, type RefObject } from 'react'
import { sectionNav } from '@/content/site'
import { onFrame } from './motion'

/**
 * Which home-page section is in view: the last one whose top has passed a
 * line a third of the way down the viewport.
 */
export function useActiveSection(enabled: boolean) {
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
export function useScrollChrome(header: RefObject<HTMLElement | null>) {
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
