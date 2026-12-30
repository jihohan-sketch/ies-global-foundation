import { cx } from '@/lib/utils'
import { LogoMark } from './LogoMark'

/** The IES mark set beside the Foundation's name. */
export function Logo({
  className,
  variant = 'dark',
}: {
  className?: string
  /** `dark` = navy ink for paper; `light` = paper ink for the navy footer. */
  variant?: 'light' | 'dark'
}) {
  const ink = variant === 'light' ? 'text-white' : 'text-navy-700'
  return (
    <span className={cx('flex items-center gap-3', className)}>
      <LogoMark className="h-9 w-9" />
      <span className={cx('font-semibold tracking-[-0.02em] text-[1.0625rem] leading-none whitespace-nowrap', ink)}>
        IES Global Foundation
      </span>
    </span>
  )
}
