/**
 * Site-wide settings: name, contact, branches, navigation.
 */
import crestKorea from '@/assets/brand/crest-korea.webp'
import crestUnitedKingdom from '@/assets/brand/crest-united-kingdom.webp'
import crestUnitedStates from '@/assets/brand/crest-united-states.webp'
import korea from './data/branches/korea.json'
import unitedKingdom from './data/branches/united-kingdom.json'
import unitedStates from './data/branches/united-states.json'

export const site = {
  name: 'IES Global Foundation',
  shortName: 'IES',
  /** Confirmed contact address — published on ie-society.com and used by the contact form. */
  email: 'theiesociety@gmail.com',
  /** The organization's YouTube channel. */
  youtube: 'https://www.youtube.com/@InterscholasticEthicsSocie-r8w',
  /** The Foundation's own Instagram accounts; each branch's is on its entry below. */
  instagram: ['iesnational', 'intethicsociety'],
  copyright: `© ${new Date().getFullYear()} IES Global Foundation`,
  seo: {
    title: 'IES Global Foundation — One foundation, three countries',
    description:
      'IES Global Foundation connects the IES branches in Korea, the United States, and the United Kingdom. It gives them tasks, helps them plan, and funds their work.',
  },
} as const

export type BranchId = 'korea' | 'united-states' | 'united-kingdom'

/** What each file in `src/content/data/branches/` holds; edited at /admin. */
interface BranchFile {
  name: string
  country: string
  /** The year on the branch's own crest. */
  established: string
  /** One sentence. */
  summary: string
  /** A short paragraph: what the branch is and what it has done. */
  intro: string
  website: string
  websiteLabel: string
  /** Instagram handle, without the @. */
  instagram?: string
  /** The branch's own membership form. Without one, the Join page takes the application. */
  applicationUrl?: string
}

export interface Branch extends BranchFile {
  id: BranchId
  /** As it reads in a sentence: "in the United Kingdom". */
  inCountry: string
  crest: string
  domain: string
  /** On the map (lib/atlas.ts): the pin, and the area to show when it is chosen. */
  map: { x: number; y: number; view: { x: number; y: number; w: number; h: number } }
}

const branch = (id: BranchId, file: BranchFile, rest: Pick<Branch, 'inCountry' | 'crest' | 'map'>): Branch => ({
  ...file,
  ...rest,
  id,
  domain: new URL(file.website).hostname,
})

/**
 * National branches, presented as equals. Everything on the site that lists,
 * counts, or maps the branches reads from here.
 */
export const branches: Branch[] = [
  branch('korea', korea, {
    inCountry: 'South Korea',
    crest: crestKorea,
    map: { x: 1028, y: 182, view: { x: 994, y: 152, w: 74, h: 70 } },
  }),
  branch('united-states', unitedStates, {
    inCountry: 'the United States',
    crest: crestUnitedStates,
    map: { x: 212, y: 175, view: { x: 4, y: 104, w: 262, h: 160 } },
  }),
  branch('united-kingdom', unitedKingdom, {
    inCountry: 'the United Kingdom',
    crest: crestUnitedKingdom,
    map: { x: 520, y: 112, view: { x: 464, y: 60, w: 94, h: 76 } },
  }),
]

export const instagramUrl = (handle: string) => `https://www.instagram.com/${handle}/`

export const branchById = (id: string | undefined) => branches.find((b) => b.id === id)

/** The in-page anchors in the header. `id` is the section's element id on the home page. */
export const sectionNav = [
  { id: 'purpose', label: 'About' },
  { id: 'branches', label: 'Branches' },
  { id: 'impact', label: 'Impact' },
  { id: 'council', label: 'Leadership' },
] as const

/** Pages in the header, after the anchors. */
export const pageNav = [
  { to: '/news', label: 'News' },
  { to: '/events', label: 'Events' },
  { to: '/gallery', label: 'Gallery' },
] as const

export const legalNav = [
  { label: 'Privacy Policy', href: '/privacy' },
  { label: 'Terms of Use', href: '/terms' },
  { label: 'Participant Safety', href: '/participant-safety' },
]
