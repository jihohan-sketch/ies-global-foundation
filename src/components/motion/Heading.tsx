import type { ElementType } from 'react'
import { cx } from '@/lib/utils'

/** A heading that fades up once: as it scrolls into view, or as the page arrives. */
export function Heading({
  text,
  as: Tag = 'span',
  className,
  id,
  trigger = 'scroll',
}: {
  text: string
  as?: ElementType
  className?: string
  id?: string
  trigger?: 'scroll' | 'load'
}) {
  return (
    <Tag id={id} className={cx(trigger === 'load' && 'hero-line', className)} data-reveal={trigger === 'scroll' ? 'up' : undefined}>
      {text}
    </Tag>
  )
}
