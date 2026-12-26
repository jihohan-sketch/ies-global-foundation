import mark from '@/assets/brand/ies-mark.png'
import { cx } from '@/lib/utils'

/*
 * Official IES mark: a silver "I" with two doves on a blue roundel.
 *
 * The artwork carries its own colours and a transparent surround, so it sits on
 * both light and dark surfaces unchanged. Decorative here: the Foundation's
 * name is always set beside it.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <img
      src={mark}
      alt=""
      aria-hidden
      width={256}
      height={256}
      className={cx('shrink-0', className)}
    />
  )
}
