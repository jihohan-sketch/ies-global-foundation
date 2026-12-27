/**
 * NEWS & STORIES — each story is one file in `src/content/data/news/`, edited at
 * /admin or by hand. The file name is its address: /news/<slug>.
 *
 * `branches` says whose news it is; a story with none belongs to the Foundation
 * as a whole. `relatedEvents` ties it to the calendar and the gallery, and the
 * link shows on both sides.
 */
import { byDateDesc, formatDay } from '@/lib/dates'
import { events, type EventPhoto, type IesEvent } from './events'
import { branchById, type BranchId } from './site'

export const newsCategories = [
  'Activity',
  'Branch announcement',
  'Project update',
  'Member achievement',
  'Community initiative',
  'Milestone',
] as const
export type NewsCategory = (typeof newsCategories)[number]

interface StoryFile {
  title: string
  /** ISO, a day or a month. */
  date: string
  category: NewsCategory
  branches: BranchId[]
  summary: string
  cover?: Partial<EventPhoto>
  /** Markdown. */
  body: string
  photos?: EventPhoto[]
  relatedEvents?: string[]
  /** Who first reported it, when the story draws on a branch's own site. */
  sourceLabel?: string
  sourceUrl?: string
  /** The newest featured story leads the page. */
  featured?: boolean
  /** True hides the story from the site. */
  draft?: boolean
}

export interface Story extends Omit<StoryFile, 'cover'> {
  slug: string
  dateLabel: string
  /** "South Korea · United States", or "Global" for the Foundation's own news. */
  place: string
  cover?: EventPhoto
  photos: EventPhoto[]
  events: IesEvent[]
}

const files = import.meta.glob<StoryFile>('./data/news/*.json', { eager: true, import: 'default' })

/** Newest first. */
export const stories: Story[] = Object.entries(files)
  .filter(([, s]) => !s.draft)
  .map(([path, s]) => {
    const branches = s.branches ?? []
    return {
      ...s,
      branches,
      slug: path.split('/').pop()!.replace('.json', ''),
      dateLabel: formatDay(s.date),
      place: branches.map((b) => branchById(b)?.country).join(' · ') || 'Global',
      cover: s.cover?.src ? { src: s.cover.src, alt: s.cover.alt ?? '' } : undefined,
      photos: s.photos ?? [],
      events: (s.relatedEvents ?? []).flatMap((id) => events.find((e) => e.id === id) ?? []),
    }
  })
  .sort(byDateDesc)

export const storyBySlug = (slug: string | undefined) => stories.find((s) => s.slug === slug)
export const storiesByBranch = (id: BranchId) => stories.filter((s) => s.branches.includes(id))
export const storiesByEvent = (eventId: string) => stories.filter((s) => s.relatedEvents?.includes(eventId))

/** The story that opens a list: the newest featured one, or else the newest. */
export const leadOf = (list: Story[]) => list.find((s) => s.featured) ?? list[0]

/** Up to `n` other stories, closest first: same event, then same branch, then newest. */
export function relatedStories(story: Story, n = 3): Story[] {
  const score = (s: Story) =>
    (s.relatedEvents?.some((e) => story.relatedEvents?.includes(e)) ? 2 : 0) +
    (s.branches.some((b) => story.branches.includes(b)) ? 1 : 0)
  return stories
    .filter((s) => s.slug !== story.slug)
    .sort((a, b) => score(b) - score(a))
    .slice(0, n)
}
