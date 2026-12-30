import { LeadStory, StoryTile } from '@/components/news/StoryTile'
import { BranchNotice } from '@/components/ui/BranchNotice'
import { Choice } from '@/components/ui/Choice'
import { PageHeader } from '@/components/ui/PageHeader'
import { leadOf, newsCategories, stories } from '@/content/news'
import { branches } from '@/content/site'
import { useSeo } from '@/lib/seo'
import { useFilters } from '@/lib/useFilters'

/** Only categories that have a story, so no filter leads nowhere by itself. */
const categories = newsCategories.filter((c) => stories.some((s) => s.category === c))

export default function News() {
  useSeo({
    title: 'News and stories',
    description: 'What IES is doing in Korea, the United States, and the United Kingdom: activities, announcements, and milestones.',
    path: '/news',
  })
  const { params, set, branch } = useFilters()
  const global = params.get('branch') === 'global'
  const category = categories.find((c) => c === params.get('category'))
  const list = stories.filter(
    (s) =>
      (global ? s.branches.length === 0 : !branch || s.branches.includes(branch.id)) &&
      (!category || s.category === category),
  )
  const lead = list.length > 0 ? leadOf(list) : undefined
  const rest = list.filter((s) => s !== lead)

  return (
    <div className="pb-28">
      <PageHeader eyebrow="News and stories" title="What IES is doing">
        <p>Activities, announcements, and milestones from the three branches and the Foundation.</p>
      </PageHeader>

      <div className="gallery-bar">
        <div className="container-page flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-3">
          <Choice
            label="Country"
            value={global ? 'global' : (branch?.id ?? 'all')}
            onChange={(v) => set({ branch: v === 'all' ? null : v })}
            options={[
              ['all', 'All news'],
              ...branches.map((b) => [b.id, b.country] as const),
              ['global', 'Foundation'],
            ]}
          />
          <label className="flex items-center gap-3 text-[0.9375rem] text-slate">
            About
            <select
              value={category ?? ''}
              onChange={(e) => set({ category: e.target.value || null })}
              className="min-h-10 rounded-full border border-[#7d8796] bg-white px-4 font-medium text-navy"
            >
              <option value="">Everything</option>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {list.length} {list.length === 1 ? 'story' : 'stories'} shown
      </p>

      <div className="container-page mt-14">
        {lead && <LeadStory key={lead.slug} story={lead} />}
        {rest.length > 0 && (
          <ul className="stories">
            {rest.map((s, i) => (
              <StoryTile key={s.slug} story={s} index={i} />
            ))}
          </ul>
        )}
        {!lead &&
          (branch && !category ? (
            <BranchNotice branch={branch}>{`Stories from ${branch.name} will appear here as the branch publishes them.`}</BranchNotice>
          ) : (
            <p className="border-y py-12 font-semibold tracking-[-0.02em] text-[1.625rem] text-navy">
              No stories for this combination yet. Try showing everything.
            </p>
          ))}
      </div>
    </div>
  )
}
