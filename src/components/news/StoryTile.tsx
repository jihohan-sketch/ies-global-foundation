import type { CSSProperties } from 'react'
import mark from '@/assets/brand/ies-mark.png'
import { TransitionLink } from '@/components/motion/TransitionLink'
import { Picture } from '@/components/ui/Picture'
import type { Story } from '@/content/news'
import { branchById } from '@/content/site'
import { SIZES } from '@/lib/images'
import { cx } from '@/lib/utils'

/** "Activity · South Korea · November 2026" */
export function StoryMeta({ story, className }: { story: Story; className?: string }) {
  return (
    <span className={cx('story-meta', className)}>
      <span className="font-semibold text-[var(--accent)]">{story.category}</span>
      <span>{story.place}</span>
      <time dateTime={story.date}>{story.dateLabel}</time>
    </span>
  )
}

/** The crests of the branches a story is about, or the Foundation's mark. */
export function StoryCrests({ story, size }: { story: Story; size: number }) {
  const crests = story.branches.map((b) => branchById(b)!.crest)
  return (
    <span className="flex gap-3">
      {(crests.length ? crests : [mark]).map((src) => (
        <img key={src} src={src} alt="" width={size} height={size} loading="lazy" style={{ width: size, height: size }} />
      ))}
    </span>
  )
}

/** The story that opens a page: a large photograph with the headline beside it. */
export function LeadStory({ story, level: H = 'h2' }: { story: Story; level?: 'h2' | 'h3' }) {
  return (
    <TransitionLink to={`/news/${story.slug}`} className="lead-story">
      <span className={cx('lead-story-photo', !story.cover && 'is-plain')}>
        {story.cover ? (
          <Picture src={story.cover.src} alt={story.cover.alt} sizes={SIZES.wide} />
        ) : (
          <StoryCrests story={story} size={160} />
        )}
      </span>
      <span className="lead-story-text">
        <StoryMeta story={story} />
        <H className="mt-4 text-[clamp(2rem,3.4vw,3.25rem)] leading-[1.04] tracking-[-0.018em] text-navy">{story.title}</H>
        <span className="mt-4 block text-lead text-ink-soft">{story.summary}</span>
        <span className="story-more">
          Read the story <span aria-hidden>→</span>
        </span>
      </span>
    </TransitionLink>
  )
}

/**
 * A story in the grid. With a photograph, the picture leads; without one the
 * words are set large on their own ground, so no stock image is ever needed.
 */
export function StoryTile({ story, index = 0, level: H = 'h2' }: { story: Story; index?: number; level?: 'h2' | 'h3' }) {
  return (
    <li data-reveal="up" style={{ '--d': `${(index % 3) * 80}ms` } as CSSProperties}>
      <TransitionLink to={`/news/${story.slug}`} className={cx('story', !story.cover && 'story-plain')}>
        {story.cover ? (
          <span className="story-photo">
            <Picture src={story.cover.src} alt={story.cover.alt} />
          </span>
        ) : (
          <StoryCrests story={story} size={56} />
        )}
        <span className="story-text">
          <StoryMeta story={story} />
          <H className="story-title">{story.title}</H>
          <span className="mt-2 block text-[0.9375rem] leading-relaxed text-ink-soft">{story.summary}</span>
        </span>
      </TransitionLink>
    </li>
  )
}

/** A story as one line of a list. */
export function StoryRow({ story, level: H = 'h3' }: { story: Story; level?: 'h3' | 'h4' }) {
  return (
    <li>
      <TransitionLink to={`/news/${story.slug}`} className="story-row">
        <StoryMeta story={story} />
        <H className="story-title">{story.title}</H>
      </TransitionLink>
    </li>
  )
}
