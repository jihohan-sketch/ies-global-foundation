import type { ReactNode } from 'react'
import { Heading } from '@/components/motion/Heading'

/**
 * Title block for the secondary pages.
 */
export function PageHeader({
  eyebrow,
  title,
  children,
}: {
  eyebrow?: string
  title: string
  children?: ReactNode
}) {
  return (
    <div className="container-page pt-16 pb-10 md:pt-24">
      {eyebrow && <p className="hero-line eyebrow">{eyebrow}</p>}
      <Heading
        as="h1"
        text={title}
        trigger="load"
       
       
        className="text-display mt-4 max-w-[18ch] text-navy"
      />
      {children && (
        <div className="hero-line hero-line-late text-lead mt-6 max-w-[42rem] text-ink-soft">
          {children}
        </div>
      )}
    </div>
  )
}
