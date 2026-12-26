import { useEffect, useRef, type PointerEvent } from 'react'
import type { MediaItem } from '@/content/events'
import { image } from '@/lib/images'

/**
 * A full-screen viewer for photographs and films, on the native <dialog>: it
 * traps focus, closes on Escape and returns focus to whatever opened it. Arrow
 * keys, the side buttons, and a swipe step through the set.
 */
export function Lightbox({
  items,
  index,
  onChange,
  onClose,
}: {
  items: MediaItem[]
  index: number | null
  onChange: (i: number) => void
  onClose: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const swipe = useRef<{ x: number; y: number } | null>(null)
  const open = index !== null
  const n = items.length
  const next = () => onChange((index! + 1) % n)
  const back = () => onChange((index! - 1 + n) % n)

  useEffect(() => {
    const d = dialog.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  useEffect(() => {
    if (index === null) return
    const key = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') onChange((index + 1) % n)
      if (e.key === 'ArrowLeft') onChange((index - 1 + n) % n)
    }
    window.addEventListener('keydown', key)
    // Have the neighbours ready, so stepping through feels immediate.
    for (const i of [index + 1, index - 1 + n]) {
      const item = items[i % n]
      if (item?.type !== 'photo') continue
      const img = image(item.src)
      const pre = new Image()
      pre.sizes = '90vw'
      pre.srcset = img.srcSet ?? ''
      pre.src = img.src
    }
    return () => window.removeEventListener('keydown', key)
  }, [index, n, items, onChange])

  const item = open ? items[index] : null
  const img = item?.type === 'photo' ? image(item.src) : null

  const down = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') swipe.current = { x: e.clientX, y: e.clientY }
  }
  const up = (e: PointerEvent) => {
    const s = swipe.current
    swipe.current = null
    if (!s) return
    const dx = e.clientX - s.x
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - s.y) * 1.5) (dx < 0 ? next : back)()
  }

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      aria-label={item?.type === 'video' ? 'Film' : 'Photograph'}
      className="lightbox"
    >
      {item && (
        <div
          className="lightbox-stage"
          onPointerDown={down}
          onPointerUp={up}
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          <figure key={item.key} className="lightbox-figure">
            {item.type === 'photo' && img ? (
              <img
                src={img.src}
                srcSet={img.srcSet}
                sizes="90vw"
                alt={item.alt}
                draggable={false}
                className="max-h-[calc(100dvh-10.5rem)] w-auto max-w-full object-contain"
              />
            ) : (
              item.type === 'video' && (
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${item.youtubeId}?autoplay=1&rel=0`}
                  title={item.title}
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                  allowFullScreen
                  className="lightbox-film"
                />
              )
            )}
          </figure>
          <div className="lightbox-bar">
            <p aria-live="polite" className="min-w-0 text-[0.875rem] text-mist">
              <span className="mr-3 text-gold tabular-nums">
                {index! + 1} / {n}
              </span>
              {item.caption}
            </p>
            <div className="flex shrink-0 gap-2">
              {n > 1 && (
                <>
                  <button type="button" onClick={back} className="lightbox-btn" aria-label="Previous">
                    <span aria-hidden>←</span>
                  </button>
                  <button type="button" onClick={next} className="lightbox-btn" aria-label="Next">
                    <span aria-hidden>→</span>
                  </button>
                </>
              )}
              <button type="button" onClick={onClose} className="lightbox-btn px-5" autoFocus>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  )
}
