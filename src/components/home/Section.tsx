import { useRef, type ReactNode } from 'react'
import { SplitWords } from '@/components/motion/SplitWords'
import { useMotionOK, useScrollProgress } from '@/lib/motion'
import { cx } from '@/lib/utils'

const tones = {
  paper: 'bg-paper',
  bone: 'bg-bone',
  navy: 'bg-navy text-paper',
} as const

/**
 * A home-page section. `tabIndex={-1}` lets the header's anchor links move
 * keyboard focus here after scrolling. The navy tone switches the section's
 * rules and accent to their dark-ground values. `flush` drops the padding and
 * the inner container, for sections that lay out their own full-bleed parts.
 * `sheet` makes the section arrive like a card laid over the one before:
 * rounded at the top and slightly inset, flattening to full width as it
 * reaches the top of the screen.
 */
export function Section({
  id,
  labelledBy,
  tone = 'paper',
  flush = false,
  sheet = false,
  className,
  children,
}: {
  id: string
  labelledBy: string
  tone?: keyof typeof tones
  flush?: boolean
  sheet?: boolean
  className?: string
  children: ReactNode
}) {
  const ref = useRef<HTMLElement>(null)
  const motion = useMotionOK()
  useScrollProgress(
    ref,
    (p) => {
      const el = ref.current
      if (!el) return
      const k = 1 - p
      el.style.setProperty('--sheet-r', `${k * 2}rem`)
      el.style.setProperty('--sheet-s', String(1 - k * 0.02))
    },
    { mode: 'enter', enabled: sheet && motion },
  )
  return (
    <section
      ref={ref}
      id={id}
      aria-labelledby={labelledBy}
      tabIndex={-1}
      data-ground={tone === 'navy' ? 'dark' : undefined}
      className={cx(
        'relative border-t',
        !flush && 'py-24 md:py-32',
        tones[tone],
        sheet && motion && 'sheet',
        className,
      )}
    >
      {flush ? children : <div className="container-page">{children}</div>}
    </section>
  )
}

/** A section heading whose words rise into place as it comes into view. */
export function SectionHeading({ id, children }: { id: string; children: string }) {
  return <SplitWords as="h2" id={id} text={children} className="text-h2 text-current" />
}
