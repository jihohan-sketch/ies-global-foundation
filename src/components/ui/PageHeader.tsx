import type { ReactNode } from 'react'
import { SplitWords } from '@/components/motion/SplitWords'

/**
 * Title block for the secondary pages (contact, policies, 404). The title
 * rises word by word as the page arrives; the lead follows it in.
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
      <SplitWords
        as="h1"
        text={title}
        trigger="load"
        delay={80}
        step={70}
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
