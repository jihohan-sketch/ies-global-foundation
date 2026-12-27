import { useCallback, useState } from 'react'
import { useParams } from 'react-router-dom'
import { MediaWall } from '@/components/gallery/MediaWall'
import { Lightbox } from '@/components/motion/Lightbox'
import { SplitWords } from '@/components/motion/SplitWords'
import { TransitionLink } from '@/components/motion/TransitionLink'
import { StoryMeta, StoryRow } from '@/components/news/StoryTile'
import { Prose } from '@/components/ui/Markdown'
import { Picture } from '@/components/ui/Picture'
import type { MediaItem } from '@/content/events'
import { relatedStories, storyBySlug, type Story as StoryData } from '@/content/news'
import { branchById } from '@/content/site'
import { SIZES, image } from '@/lib/images'
import { useSeo } from '@/lib/seo'
import NotFound from './NotFound'

function StoryView({ story }: { story: StoryData }) {
  useSeo({
    title: story.title,
    description: story.summary,
    path: `/news/${story.slug}`,
    type: 'article',
    publishedTime: story.date,
    image: story.cover && new URL(image(story.cover.src).src, location.origin).href,
  })
  const [open, setOpen] = useState<number | null>(null)
  const close = useCallback(() => setOpen(null), [])
  const photos: MediaItem[] = story.photos.map((p) => ({
    type: 'photo',
    key: p.src,
    src: p.src,
    alt: p.alt,
    caption: story.title,
    eventId: story.slug,
  }))
  const withPhotos = story.events.filter((e) => e.photos.length > 0)

  return (
    <article>
      <header className="container-page pt-12 pb-10 md:pt-16">
        <TransitionLink to="/news" className="hero-line link text-[0.9375rem] font-medium text-navy">
          All news and stories
        </TransitionLink>
        <div className="hero-line mt-10">
          <StoryMeta story={story} />
        </div>
        <SplitWords
          as="h1"
          text={story.title}
          trigger="load"
          delay={80}
          step={50}
          className="mt-4 max-w-[20ch] text-[clamp(2.5rem,5.6vw,5rem)] leading-[1] tracking-[-0.025em] text-navy"
        />
        <p className="hero-line hero-line-late text-lead mt-6 max-w-[42rem] text-ink-soft">{story.summary}</p>
      </header>

      {story.cover && (
        <div className="container-page">
          <div className="hero-line-late hero-line aspect-[16/9] max-h-[80svh] w-full overflow-hidden rounded-[0.375rem] bg-bone">
            <Picture src={story.cover.src} alt={story.cover.alt} sizes={SIZES.wide} eager />
          </div>
        </div>
      )}

      <div className="container-page grid gap-x-20 gap-y-14 py-14 md:py-20 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <Prose>{story.body}</Prose>
        <aside className="space-y-9 border-t pt-8 lg:border-t-0 lg:pt-0">
          {story.events.length > 0 && (
            <div>
              <h2 className="eyebrow !font-sans">From the calendar</h2>
              <ul className="mt-3 space-y-4">
                {story.events.map((e) => (
                  <li key={e.id}>
                    <TransitionLink to={`/events/${e.id}`} className="link font-medium text-navy">
                      {e.title}
                    </TransitionLink>
                    <span className="mt-1 block text-[0.875rem] text-slate">{e.dateLabel}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {story.branches.length > 0 && (
            <div>
              <h2 className="eyebrow !font-sans">{story.branches.length > 1 ? 'Branches' : 'Branch'}</h2>
              <ul className="mt-3 space-y-3">
                {story.branches.map((id) => {
                  const b = branchById(id)!
                  return (
                    <li key={id}>
                      <TransitionLink to={`/branches/${id}`} className="flex items-center gap-3 font-medium text-navy">
                        <img src={b.crest} alt="" width={40} height={40} className="h-10 w-10" />
                        <span className="link">{b.name}</span>
                      </TransitionLink>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
          {story.sourceUrl && (
            <p className="text-[0.9375rem] text-ink-soft">
              First reported by{' '}
              <a href={story.sourceUrl} target="_blank" rel="noopener noreferrer" className="link text-navy">
                {story.sourceLabel || new URL(story.sourceUrl).hostname}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              .
            </p>
          )}
        </aside>
      </div>

      {photos.length > 0 && (
        <section aria-labelledby="story-photos" className="container-page pb-20">
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-4">
            <h2 id="story-photos" className="text-h2 text-navy">
              Photographs
            </h2>
            {withPhotos.length > 0 && (
              <TransitionLink to={`/gallery#${withPhotos[0].id}`} className="link font-medium text-navy">
                More in the gallery
              </TransitionLink>
            )}
          </div>
          <MediaWall items={photos} onOpen={(m) => setOpen(photos.indexOf(m))} />
        </section>
      )}

      <section aria-labelledby="more-stories" className="bg-bone">
        <div className="container-page py-20 md:py-24">
          <h2 id="more-stories" className="text-h2 text-navy">
            Read next
          </h2>
          <ul className="mt-8 grid gap-x-12 border-t border-[var(--rule-strong)] md:grid-cols-3">
            {relatedStories(story).map((s) => (
              <StoryRow key={s.slug} story={s} />
            ))}
          </ul>
        </div>
      </section>
      <Lightbox items={photos} index={open} onChange={setOpen} onClose={close} />
    </article>
  )
}

export default function Story() {
  const { slug } = useParams()
  const story = storyBySlug(slug)
  return story ? <StoryView key={story.slug} story={story} /> : <NotFound />
}
