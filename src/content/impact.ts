/**
 * IMPACT FIGURES — `src/content/data/impact.json`, edited at /admin.
 *
 * Every place that shows a figure (the hero, the Impact section, the Join page)
 * reads it from here, so a number is changed once.
 *
 * A figure either is typed in (`source: 'manual'`) or counts itself from the
 * site's content. One that is unpublished or has no value is left out entirely:
 * publish a figure only when the Foundation's records support it.
 */
import { formatDay } from '@/lib/dates'
import data from './data/impact.json'
import { events, eventsByTheme } from './events'
import { branches } from './site'

export type MetricSource = 'manual' | 'branches' | 'events' | 'forums'

interface MetricFile {
  id: string
  label: string
  note?: string
  source: MetricSource
  value?: number | null
  /** e.g. a currency sign. */
  prefix?: string
  suffix?: string
  link?: string
  published: boolean
}

export interface Metric extends MetricFile {
  value: number
  /** "₩1,000,000" */
  display: string
}

const counted: Record<Exclude<MetricSource, 'manual'>, number> = {
  branches: branches.length,
  events: events.length,
  forums: eventsByTheme('forum').length,
}

export const metrics: Metric[] = (data.metrics as MetricFile[]).flatMap((m) => {
  const value = m.source === 'manual' ? m.value : counted[m.source]
  if (!m.published || value === undefined || value === null) return []
  return [{ ...m, value, display: `${m.prefix ?? ''}${value.toLocaleString('en-US')}${m.suffix ?? ''}` }]
})

export const metric = (id: string) => metrics.find((m) => m.id === id)

/** "December 2026" */
export const impactAsOf = formatDay(data.asOf)
