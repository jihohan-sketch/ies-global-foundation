import { useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import { Magnetic } from '@/components/motion/Magnetic'
import { handoverNote } from '@/content/home'
import { useMotionOK } from '@/lib/motion'
import { cx } from '@/lib/utils'

/**
 * "A note for the next team": a writing surface set in the Foundation's
 * display serif. Visitors type their own line, change its size, slant and
 * ink, or pull another example. It is the second step of the handover
 * (prepare: write it down) made into something to play with.
 *
 * Nothing typed is stored or sent; it lives in component state only.
 *
 * When an example is pulled, its letters land one by one, each from its own
 * small offset, like type being set.
 */
/** Split into words and the spaces after them, keeping each piece's offset. */
function words(text: string) {
  const out: { part: string; start: number }[] = []
  for (const m of text.matchAll(/\S+\s*|\s+/g)) out.push({ part: m[0], start: m.index })
  return out
}

export function HandoverNote() {
  const [text, setText] = useState(handoverNote.examples[0])
  const [example, setExample] = useState(0)
  const [size, setSize] = useState(64)
  const [italic, setItalic] = useState(false)
  const [ink, setInk] = useState<'paper' | 'gold'>('paper')
  const [setting, setSetting] = useState(0) // bumps to replay the typesetting
  const motion = useMotionOK()
  const area = useRef<HTMLTextAreaElement>(null)
  const sizeId = useId()

  const next = () => {
    const i = (example + 1) % handoverNote.examples.length
    setExample(i)
    setText(handoverNote.examples[i])
    setSetting((n) => n + 1)
  }

  // Once the last letter has landed, hand the text back to the real field.
  useEffect(() => {
    if (setting === 0) return
    const t = window.setTimeout(() => setSetting(0), text.length * 18 + 750)
    return () => window.clearTimeout(t)
  }, [setting]) // eslint-disable-line react-hooks/exhaustive-deps

  // Grow the field with its text, so long notes never scroll inside it.
  useEffect(() => {
    const el = area.current
    if (!el) return
    el.style.height = '0px'
    el.style.height = `${el.scrollHeight}px`
  }, [text, size, italic])

  const typeStyle: CSSProperties = {
    fontSize: `clamp(1.75rem, ${size / 16}rem, 11vw)`,
    fontStyle: italic ? 'italic' : 'normal',
    color: ink === 'gold' ? 'var(--color-gold)' : 'var(--color-paper)',
  }

  return (
    <div className="note relative overflow-hidden rounded-[1.75rem] border border-[var(--rule-strong)] bg-navy-700">
      <div className="relative flex flex-wrap items-center justify-between gap-4 border-b border-[var(--rule)] px-6 py-4 md:px-8">
        <p className="eyebrow">{handoverNote.heading}</p>
        <div className="flex flex-wrap items-center gap-2 text-[0.8125rem]">
          <label htmlFor={sizeId} className="flex items-center gap-3 rounded-full border border-[var(--rule)] px-4 py-2 text-mist">
            Size
            <input
              id={sizeId}
              type="range"
              min={32}
              max={120}
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              className="note-range w-24"
            />
          </label>
          <button
            type="button"
            aria-pressed={italic}
            onClick={() => setItalic((v) => !v)}
            className={cx('note-chip', italic && 'is-on')}
          >
            <span className="font-serif text-[1rem] italic">Italic</span>
          </button>
          <button
            type="button"
            aria-pressed={ink === 'gold'}
            onClick={() => setInk((v) => (v === 'gold' ? 'paper' : 'gold'))}
            className={cx('note-chip', ink === 'gold' && 'is-on')}
          >
            <span aria-hidden className="h-3 w-3 rounded-full bg-gold" />
            Gold ink
          </button>
        </div>
      </div>

      <div className="relative px-6 pt-10 pb-8 md:px-12 md:pt-14">
        <p className="text-[0.8125rem] text-mist">{handoverNote.prompt}</p>
        <div className="relative mt-4">
          {/* The typesetting animation plays on this copy; the textarea sits
              on top, transparent, until the letters have landed. */}
          {motion && setting > 0 && (
            <p key={setting} aria-hidden className="note-setting pointer-events-none absolute inset-0 font-serif leading-[1.05] tracking-[-0.01em]" style={typeStyle}>
              {words(text).map(({ part, start }) => (
                <span key={start} className="w">
                  {part.split('').map((c, j) => {
                    const i = start + j
                    return (
                      <span
                        key={j}
                        style={
                          {
                            '--d': `${i * 18}ms`,
                            '--x': `${((i * 37) % 11) - 5}px`,
                            '--y': `${((i * 53) % 17) - 4}px`,
                            '--r': `${((i * 29) % 13) - 6}deg`,
                          } as CSSProperties
                        }
                      >
                        {c}
                      </span>
                    )
                  })}
                </span>
              ))}
            </p>
          )}
          <textarea
            ref={area}
            value={text}
            onChange={(e) => {
              setText(e.target.value)
              setSetting(0)
            }}
            aria-label="Your note to the next team"
            spellCheck={false}
            rows={1}
            maxLength={140}
            className={cx(
              'note-field relative block w-full resize-none overflow-hidden bg-transparent font-serif leading-[1.05] tracking-[-0.01em] outline-none placeholder:text-mist/50',
              motion && setting > 0 && 'is-setting',
            )}
            style={typeStyle}
            placeholder="Write something your successor should know…"
          />
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
          <p className="max-w-[28rem] text-[0.8125rem] text-mist">{handoverNote.privacy}</p>
          <Magnetic>
            <button type="button" onClick={next} className="btn btn-gold">
              <span className="btn-label">Another example</span>
            </button>
          </Magnetic>
        </div>
      </div>
    </div>
  )
}
