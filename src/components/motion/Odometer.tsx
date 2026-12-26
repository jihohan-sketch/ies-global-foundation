import type { CSSProperties } from 'react'

const DIGITS = '0123456789'

/**
 * A number whose digits roll into place like a mechanical counter when the
 * reveal observer marks it `is-in`. Each digit is a column of 0–9 shifted to
 * its value; columns further right travel a little longer.
 *
 * Non-digit characters (commas) stand still. Screen readers get the plain value.
 */
export function Odometer({ value, className }: { value: string; className?: string }) {
  const chars = value.split('')
  return (
    <span className={className} data-reveal="odometer">
      <span className="sr-only">{value}</span>
      <span aria-hidden className="odometer">
        {chars.map((c, i) =>
          DIGITS.includes(c) ? (
            <span key={i} className="odometer-col">
              <span
                className="odometer-strip"
                style={
                  {
                    '--n': Number(c),
                    '--d': `${i * 90}ms`,
                  } as CSSProperties
                }
              >
                {DIGITS.split('').map((d) => (
                  <span key={d}>{d}</span>
                ))}
              </span>
            </span>
          ) : (
            <span key={i}>{c}</span>
          ),
        )}
      </span>
    </span>
  )
}
