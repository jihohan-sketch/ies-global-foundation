import { SIZES, image } from '@/lib/images'
import { cx } from '@/lib/utils'

/** A photograph from src/assets that fills its frame. */
export function Picture({
  src,
  alt,
  sizes = SIZES.card,
  className,
  eager = false,
}: {
  src: string
  alt: string
  sizes?: string
  className?: string
  eager?: boolean
}) {
  const img = image(src)
  return (
    <img
      src={img.src}
      srcSet={img.srcSet}
      sizes={sizes}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
      className={cx('h-full w-full object-cover', className)}
    />
  )
}
