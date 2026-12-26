import { Fragment, type CSSProperties, type ElementType } from 'react'
import { cx } from '@/lib/utils'

/**
 * Text that rises into place, each word (or each letter, with `by="chars"`)
 * sliding up out of its own mask on a stagger.
 *
 * Screen readers get the sentence once, whole; the split copy is hidden from
 * them. The animation starts when the element gains `is-in` (added by the
 * reveal observer on scroll), or straight away for `trigger="load"`.
 *
 * Spaces sit *between* the masks, not inside them: trailing whitespace inside
 * an inline-block collapses and would run the words together.
 */
export function SplitWords({
  text,
  as: Tag = 'span',
  className,
  id,
  trigger = 'scroll',
  by = 'words',
  delay = 0,
  step,
}: {
  text: string
  as?: ElementType
  className?: string
  id?: string
  trigger?: 'scroll' | 'load'
  by?: 'words' | 'chars'
  /** ms before the first word. */
  delay?: number
  /** ms between pieces. */
  step?: number
}) {
  const words = text.split(' ')
  const gap = step ?? (by === 'chars' ? 22 : 55)
  let n = 0
  let depth = 0
  return (
    <Tag
      id={id}
      className={cx('split', className)}
      data-reveal={trigger === 'scroll' ? 'words' : undefined}
      data-split-load={trigger === 'load' ? '' : undefined}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {words.map((w, i) => (
          <Fragment key={i}>
            {by === 'words' ? (
              <span className="split-mask" style={{ '--z': (depth++ % 3) + 1 } as CSSProperties}>
                <span className="split-word" style={{ '--d': `${delay + n++ * gap}ms` } as CSSProperties}>
                  {w}
                </span>
              </span>
            ) : (
              // Letters of one word stay together on a line.
              <span className="split-mask whitespace-nowrap" style={{ '--z': (depth++ % 3) + 1 } as CSSProperties}>
                {w.split('').map((c, j) => (
                  <span
                    key={j}
                    className="split-word split-char"
                    style={{ '--d': `${delay + n++ * gap}ms` } as CSSProperties}
                  >
                    {c}
                  </span>
                ))}
              </span>
            )}
            {i < words.length - 1 ? ' ' : null}
          </Fragment>
        ))}
      </span>
    </Tag>
  )
}
