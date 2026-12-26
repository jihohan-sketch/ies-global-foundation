import type { CSSProperties } from 'react'
import mark from '@/assets/brand/ies-mark.png'
import { Picture } from '@/components/ui/Picture'
import type { MediaItem } from '@/content/events'
import { ratio } from '@/lib/images'

const VIDEO_RATIO = 16 / 10

/**
 * Photographs and films in justified rows: every picture keeps its own
 * proportions, rows fill the width, and the order reads left to right.
 */
export function MediaWall({ items, onOpen }: { items: MediaItem[]; onOpen: (item: MediaItem) => void }) {
  return (
    <ul className="wall">
      {items.map((item) => {
        const r = item.type === 'photo' ? ratio(item.src) : VIDEO_RATIO
        return (
          <li key={item.key} style={{ '--r': r } as CSSProperties}>
            {item.type === 'photo' ? (
              <button
                type="button"
                onClick={() => onOpen(item)}
                aria-label={`Open photograph: ${item.alt}`}
                className="wall-tile"
              >
                <Picture src={item.src} alt="" />
                <span aria-hidden className="wall-caption">
                  {item.caption}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onOpen(item)}
                aria-label={`Play film: ${item.title}`}
                className="wall-tile wall-film"
              >
                {item.poster ? (
                  <Picture src={item.poster} alt="" className="wall-poster" />
                ) : (
                  <img src={mark} alt="" loading="lazy" className="wall-mark" />
                )}
                <span aria-hidden className="wall-play" />
                <span aria-hidden className="wall-film-title">
                  {item.title}
                </span>
              </button>
            )}
          </li>
        )
      })}
      {/* Takes up the slack so the last row is not stretched. */}
      <li aria-hidden className="wall-slack" />
    </ul>
  )
}
