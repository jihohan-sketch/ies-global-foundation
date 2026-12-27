/**
 * LEADERSHIP — everyone who appears on the site.
 *
 * Each person is one file in `src/content/data/leadership/`, edited at /admin or
 * by hand. The file name is their id and address: /leadership/<id>. A record
 * renders only when `approved` is true, and each field renders only when it is
 * filled in. Leave a field empty rather than guessing: the layout is complete
 * without it.
 *
 * Rules (from the website brief):
 *   - Never infer a surname or invent a title.
 *   - Never turn an expected graduation year into an appointment date.
 *   - `years` on a service record is filled only when the dates are verified.
 *   - Current branch presidents are `branch-representative`. They are not
 *     former leaders and not Council members unless separately appointed.
 *   - Council categories (`council-active`, `council-alumni`) hold only
 *     appointments leadership has formally confirmed. Other Foundation
 *     officers go in `executive` (the Executive Leadership Team).
 *
 * Open confirmations for each person are tracked in
 * REVIEW.md, not in this file or on the page.
 *
 * Photos: put the file in `src/assets/leadership/` and set
 * `photo: '/leadership/<file>.jpg'`. Only use a photo whose identity is
 * confirmed. Without one, the profile renders as a clean text-only card.
 */

export type LeadershipCategory =
  /** Formally appointed member of the IES Leadership Council, currently serving. */
  | 'council-active'
  /** Former Council member who has stepped back from active service. */
  | 'council-alumni'
  /** Co-founders, shown in the Founding leadership row. */
  | 'founding'
  /** Foundation officers who support the organization; not Council members. */
  | 'executive'
  /** Current student leaders of a national branch. */
  | 'branch-representative'

export type BranchAffiliation = 'korea' | 'united-states' | 'united-kingdom' | 'foundation'

export interface ServiceRecord {
  /** The role exactly as held, e.g. "Co-President". */
  role: string
  /** Where it was held, e.g. "IES" or "IES Korea". */
  organization: string
  /** Verified service years only, e.g. "2023–2026". Omit if not verified. */
  years?: string
}

export interface LeadershipProfile {
  id: string
  /** Preferred full display name, as the person confirms it. */
  name: string
  /** Path under src/assets, e.g. '/leadership/name.jpg'. Confirmed identity only. */
  photo?: string
  /** Confirmed current Council, Foundation, or branch role. */
  currentRole?: string
  /** Prior IES leadership, most significant first. The first is shown on the card. */
  formerRoles: ServiceRecord[]
  /** One short sentence describing the person's current contribution. */
  contribution?: string
  branch: BranchAffiliation
  category: LeadershipCategory
  /** `confirmed` once leadership has confirmed the person's place in this category. */
  membershipStatus: 'confirmed' | 'pending'
  /** Lower numbers first, within a category. */
  order: number
  /** Profile publication approval. Nothing renders until this is true. */
  approved: boolean
}

const files = import.meta.glob<Omit<LeadershipProfile, 'id'>>('./data/leadership/*.json', {
  eager: true,
  import: 'default',
})

export const leadership: LeadershipProfile[] = Object.entries(files).map(([path, p]) => ({
  ...p,
  formerRoles: p.formerRoles ?? [],
  id: path.split('/').pop()!.replace('.json', ''),
}))

/** "Co-President, IES · 2023–2026" — years only when verified. */
export const formatService = (s: ServiceRecord) =>
  `${s.role}, ${s.organization}${s.years ? ` · ${s.years}` : ''}`

const published = (category: LeadershipCategory) =>
  leadership
    .filter((p) => p.approved && p.category === category)
    .sort((a, b) => a.order - b.order)

export const councilMembers = published('council-active')
export const councilAlumni = published('council-alumni')
export const foundingLeaders = published('founding')
export const executiveTeam = published('executive')
export const branchRepresentatives = published('branch-representative')

/** Everyone with a profile page, in the order the pages step through. */
export const profiles = [
  ...councilMembers,
  ...foundingLeaders,
  ...councilAlumni,
  ...executiveTeam,
  ...branchRepresentatives,
]

/**
 * The Council roster is formally confirmed once it has at least one approved,
 * confirmed member. Until then the section shows "Council formation in
 * progress" and the Founding leadership row only.
 */
export const councilConfirmed = councilMembers.some((p) => p.membershipStatus === 'confirmed')
