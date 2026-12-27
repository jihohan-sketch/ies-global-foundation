/**
 * EVENTS — everything IES does: past, ongoing, and announced.
 *
 * Each event is one file in `src/content/data/events/`, edited at /admin or by
 * hand. The calendar, the gallery, the timeline, the home page, the impact
 * figures, and each branch page are all built from them. The file's name is the
 * event's id and its address: /events/<id>.
 *
 * Rules:
 *   - Leave out what is not known. A date may be a day ('2026-04-02') or only a
 *     month ('2026-11'); the site shows exactly as much as is given. An event
 *     without a date is listed as undated, never guessed.
 *   - `alt` describes what is in the frame, for people who cannot see it.
 *   - Do not add photographs in which young children can be recognized unless
 *     their guardians and the host center have agreed to publication.
 *   - Nothing loads from YouTube until someone presses play.
 *
 * `npm run content:check` (part of every build) reports mistakes in the files.
 */
import { byDateDesc, formatDates, lastDay, today } from '@/lib/dates'
import films from './data/films.json'
import type { BranchId } from './site'

export interface EventPhoto {
  /** Path under src/assets, e.g. '/activities/<event-id>/<file>.jpg'. */
  src: string
  alt: string
}

export interface EventVideo {
  youtubeId: string
  title: string
  /** Publication date, ISO. */
  date?: string
}

export type EventTheme = 'forum' | 'service' | 'engagement'

export const themeLabels: Record<EventTheme, string> = {
  forum: 'Ethics Forum',
  service: 'Service',
  engagement: 'Public engagement',
}

interface EventFile {
  title: string
  branch: BranchId
  theme: EventTheme
  /** ISO, as precise as is known: '2026-11' or '2026-04-02'. */
  date?: string
  /** Last day, for events that run longer than one. */
  endDate?: string
  /** A standing program that began on `date` and still runs. */
  ongoing?: boolean
  /** As it should read, e.g. "2:00–5:00 pm KST". */
  time?: string
  location?: string
  summary: string
  /** Practical details for people who plan to come. Markdown. */
  details?: string
  /** Where to sign up, for announced events. */
  registrationUrl?: string
  photos?: EventPhoto[]
  videos?: EventVideo[]
  /** True hides the event from the site. */
  draft?: boolean
}

export interface IesEvent extends EventFile {
  id: string
  /** The date as shown, worked out from `date`, `endDate`, and `ongoing`. */
  dateLabel?: string
  photos: EventPhoto[]
}

/** Accepts a bare YouTube id or any YouTube address, as people paste both. */
const youtubeId = (v: string) => v.match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([\w-]{11})/)?.[1] ?? v.trim()
const withIds = (videos: EventVideo[] | undefined) =>
  videos?.map((v) => ({ ...v, youtubeId: youtubeId(v.youtubeId) }))

const files = import.meta.glob<EventFile>('./data/events/*.json', { eager: true, import: 'default' })

/** Newest first; undated events last. */
export const events: IesEvent[] = Object.entries(files)
  .filter(([, e]) => !e.draft)
  .map(([path, e]) => ({
    ...e,
    id: path.split('/').pop()!.replace('.json', ''),
    dateLabel: formatDates(e),
    photos: e.photos ?? [],
    videos: withIds(e.videos),
  }))
  .sort(byDateDesc)

/** Films about the organization itself, from the IES YouTube channel. */
export const organizationVideos: EventVideo[] = withIds(films.films)!

/* ------------------------------------------------------------------------ */
/* Time                                                                     */
/* ------------------------------------------------------------------------ */

export type Phase = 'upcoming' | 'ongoing' | 'past'

/**
 * Where an event stands today, on the visitor's own clock. An event is upcoming
 * until its last day (or, if only the month is known, that month) is over.
 */
export function phaseOf(e: IesEvent): Phase {
  if (!e.date) return 'past'
  if (e.ongoing) return e.date > today() ? 'upcoming' : 'ongoing'
  return lastDay(e.endDate ?? e.date) >= today() ? 'upcoming' : 'past'
}

/** Soonest first. */
export const upcomingEvents = (list = events) => list.filter((e) => phaseOf(e) === 'upcoming').reverse()
export const ongoingEvents = (list = events) => list.filter((e) => phaseOf(e) === 'ongoing')
export const pastEvents = (list = events) => list.filter((e) => phaseOf(e) === 'past')

/* ------------------------------------------------------------------------ */
/* Derived views                                                            */
/* ------------------------------------------------------------------------ */

export const eventById = (id: string) => events.find((e) => e.id === id)
export const eventsByBranch = (branch: BranchId) => events.filter((e) => e.branch === branch)
export const eventsByTheme = (theme: EventTheme) => events.filter((e) => e.theme === theme)

/** "November 2026 · Seoul", leaving out whatever is not known. */
export const eventMeta = (e: IesEvent) => [e.dateLabel, e.location].filter(Boolean).join(' · ')

/** One thing the lightbox can show. */
export type MediaItem =
  | { type: 'photo'; key: string; src: string; alt: string; caption: string; eventId: string }
  | { type: 'video'; key: string; youtubeId: string; title: string; caption: string; eventId: string; poster?: string }

export const photoItem = (e: IesEvent, p: EventPhoto): MediaItem => ({
  type: 'photo',
  key: p.src,
  src: p.src,
  alt: p.alt,
  caption: [e.title, e.dateLabel].filter(Boolean).join(', '),
  eventId: e.id,
})

export const videoItem = (v: EventVideo, eventId: string, poster?: string): MediaItem => ({
  type: 'video',
  key: v.youtubeId,
  youtubeId: v.youtubeId,
  title: v.title,
  caption: v.title,
  eventId,
  poster,
})

export const eventMedia = (e: IesEvent): MediaItem[] => [
  ...e.photos.map((p) => photoItem(e, p)),
  // A film borrows one of its event's photographs until it is played.
  ...(e.videos ?? []).map((v, i) => videoItem(v, e.id, e.photos[(i + 1) % e.photos.length]?.src)),
]
