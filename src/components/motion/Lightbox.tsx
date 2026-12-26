import { useEffect, useRef } from 'react'
import type { Photo } from '@/content/home'
import { image } from '@/lib/images'

/**
 * A full-screen photograph viewer on the native <dialog>: it traps focus,
 * closes on Escape and returns focus to the photo that opened it, all without
 * extra code. Arrow keys and the side buttons step through the set.
 */
export function Lightbox({
  photos,
  index,
  onChange,
  onClose,
}: {
  photos: Photo[]
  index: number | null
  onChange: (i: number) => void
  onClose: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const open = index !== null

  useEffect(() => {
    const d = dialog.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  useEffect(() => {
    if (!open) return
    const key = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') onChange((index! + 1) % photos.length)
      if (e.key === 'ArrowLeft') onChange((index! - 1 + photos.length) % photos.length)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [open, index, photos.length, onChange])

  const photo = open ? photos[index] : null
  const img = photo ? image(photo.src) : null

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={(e) => {
        // A click on the backdrop (the dialog itself, not its content) closes it.
        if (e.target === e.currentTarget) onClose()
      }}
      aria-label="Photograph"
      className="lightbox"
    >
      {photo && img && (
        <div className="flex h-full w-full flex-col items-center justify-center gap-4 p-4 md:p-10" onClick={(e) => e.target === e.currentTarget && onClose()}>
          <figure key={photo.src} className="lightbox-figure flex max-h-full flex-col items-center">
            <img
              src={img.src}
              srcSet={img.srcSet}
              sizes="90vw"
              alt={photo.alt}
              className="max-h-[78vh] w-auto max-w-full rounded-[1rem] object-contain"
            />
            <figcaption className="mt-4 flex w-full flex-wrap items-baseline justify-between gap-4 text-[0.875rem] text-mist">
              <span>{photo.caption}</span>
              <span className="tabular-nums">
                {index! + 1} / {photos.length}
              </span>
            </figcaption>
          </figure>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => onChange((index! - 1 + photos.length) % photos.length)}
              className="lightbox-btn"
              aria-label="Previous photograph"
            >
              <span aria-hidden>←</span>
            </button>
            <button type="button" onClick={onClose} className="lightbox-btn w-auto px-5" autoFocus>
              Close
            </button>
            <button
              type="button"
              onClick={() => onChange((index! + 1) % photos.length)}
              className="lightbox-btn"
              aria-label="Next photograph"
            >
              <span aria-hidden>→</span>
            </button>
          </div>
        </div>
      )}
    </dialog>
  )
}
