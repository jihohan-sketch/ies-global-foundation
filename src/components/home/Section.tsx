import type { ReactNode } from 'react'
import { cx } from '@/lib/utils'

const tones = {
  paper: 'bg-paper',
  bone: 'bg-bone',
  navy: 'bg-navy text-paper',
} as const

/**
 * A home-page section. `tabIndex={-1}` lets the header's anchor links move
 * keyboard focus here after scrolling. The navy tone switches the section's
 * rules and accent to their dark-ground values.
 */
export function Section({
  id,
  labelledBy,
  tone = 'paper',
  children,
}: {
  id: string
  labelledBy: string
  tone?: keyof typeof tones
  children: ReactNode
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      tabIndex={-1}
      data-ground={tone === 'navy' ? 'dark' : undefined}
      className={cx('border-t py-20 md:py-28', tones[tone])}
    >
      <div className="container-page">{children}</div>
    </section>
  )
}

export function SectionHeading({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="text-h2 text-current">
      {children}
    </h2>
  )
}
