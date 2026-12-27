/**
 * Dates in the content files are ISO text, as precise as is known: a day
 * ('2026-04-02') or a month ('2026-11'). They sort as text, and nothing here
 * ever fills in a day that was not given.
 */

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

export const monthName = (m: number) => MONTHS[m - 1]

const pad = (n: number) => String(n).padStart(2, '0')

/** Today on the visitor's clock, as ISO text. */
export function today(): string {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export const daysIn = (year: number, month: number) => new Date(year, month, 0).getDate()

/** '2026-11' → '2026-11-30'; a full date is returned as it is. */
export function lastDay(iso: string): string {
  if (iso.length > 7) return iso
  const [y, m] = iso.split('-').map(Number)
  return `${iso}-${pad(daysIn(y, m))}`
}

/** "April 2, 2026", or "November 2026" when only the month is known. */
export function formatDay(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  return d ? `${MONTHS[m - 1]} ${d}, ${y}` : `${MONTHS[m - 1]} ${y}`
}

/** "August 13–14, 2025", "November 6 – December 6, 2025", "Since September 2025". */
export function formatDates(e: { date?: string; endDate?: string; ongoing?: boolean }): string | undefined {
  const { date, endDate, ongoing } = e
  if (!date) return undefined
  if (ongoing) return `Since ${formatDay(date)}`
  if (!endDate || endDate === date) return formatDay(date)
  const [y, m, d] = date.split('-').map(Number)
  const [ey, em, ed] = endDate.split('-').map(Number)
  if (y !== ey || !d || !ed) return `${formatDay(date)} – ${formatDay(endDate)}`
  if (m === em) return `${MONTHS[m - 1]} ${d}–${ed}, ${y}`
  return `${MONTHS[m - 1]} ${d} – ${MONTHS[em - 1]} ${ed}, ${y}`
}

/** Newest first, undated last, and by title when the dates are the same. */
export const byDateDesc = (a: { date?: string; title: string }, b: { date?: string; title: string }) =>
  (b.date ?? '').localeCompare(a.date ?? '') || a.title.localeCompare(b.title)
