/**
 * Views of the content shared by the home page: the four Ethics Forums in
 * order, and the timeline from 2023 on. Nothing here is written by hand; it is
 * drawn from the event files and home.ts.
 */
import { eventById, eventsByTheme, type EventPhoto } from './events'
import { milestones, timeline } from './home'

/** "First Ethics Forum — Bioethics" → series and topic, first forum first. */
export const forums = eventsByTheme('forum')
  .slice()
  .reverse()
  .map((event) => {
    const [series, topic = series] = event.title.split(' — ')
    return { event, series, topic }
  })

export interface Entry {
  key: string
  date: string
  label: string
  title: string
  body: string
  photo?: EventPhoto
  href?: string
  crests?: readonly string[]
}

const entries: Entry[] = [
  ...milestones.map((m) => ({ key: m.date, ...m })),
  ...timeline.events.flatMap(({ id, photo }) => {
    const e = eventById(id)
    if (!e?.date) return []
    return [
      {
        key: id,
        date: e.date,
        label: e.dateLabel ?? e.date,
        title: e.title,
        body: e.summary,
        photo: photo === undefined ? undefined : e.photos[photo],
        href: `/events/${id}`,
      },
    ]
  }),
].sort((a, b) => a.date.localeCompare(b.date))

/** Only the years that have something on record. */
export const years = [...new Set(entries.map((e) => e.date.slice(0, 4)))].map((year) => ({
  year,
  entries: entries.filter((e) => e.date.startsWith(year)),
}))
