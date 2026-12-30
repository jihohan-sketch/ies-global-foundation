import type { Photo } from '@/content/home'
import { image } from '@/lib/images'
import { cx } from '@/lib/utils'

/**
 * A captioned photograph. The frame sets the shape (`frameClassName`), the
 * image fills it with `object-cover`, and the caption sits below in the
 * caption colour of whatever ground the figure is on.
 */
export function PhotoFigure({
  photo,
  sizes,
  className,
  frameClassName,
  captionClassName,
  loading = 'lazy',
  caption = true,
}: {
  photo: Photo
  sizes: string
  className?: string
  frameClassName?: string
  captionClassName?: string
  loading?: 'lazy' | 'eager'
  /** Set false when an enclosing figure already carries the caption. */
  caption?: boolean
}) {
  const img = image(photo.src)
  const Wrapper = caption ? 'figure' : 'div'
  return (
    <Wrapper className={className}>
      <div className={cx('overflow-hidden rounded-[var(--radius)] bg-bone', frameClassName)}>
        <img
          src={img.src}
          srcSet={img.srcSet}
          sizes={sizes}
          alt={photo.alt}
          loading={loading}
          decoding="async"
          fetchPriority={loading === 'eager' ? 'high' : undefined}
          className="h-full w-full object-cover"
        />
      </div>
      {caption && (
        <figcaption className={cx('mt-3 text-[0.8125rem] leading-snug text-slate', captionClassName)}>
          {photo.caption}
        </figcaption>
      )}
    </Wrapper>
  )
}
