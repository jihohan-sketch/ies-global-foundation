/**
 * Site-wide settings: name, contact, branches, navigation.
 */
import crestKorea from '@/assets/brand/crest-korea.webp'
import crestUnitedKingdom from '@/assets/brand/crest-united-kingdom.webp'
import crestUnitedStates from '@/assets/brand/crest-united-states.webp'

export const site = {
  /** Total IES membership, as given by the Foundation in December 2026. */
  members: 1253,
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

export interface Branch {
  id: BranchId
  name: string
  country: string
  /** As it reads in a sentence: "in the United Kingdom". */
  inCountry: string
  /** The year on the branch's own crest. */
  established: string
  crest: string
  summary: string
  linkLabel: string
  href: string
  domain: string
  /** Instagram handle, without the @. */
  instagram?: string
  /** Position on the world map (assets/brand/world.svg, 1128 × 420). */
  map: { x: number; y: number }
}

/**
 * National branches, presented as equals. Everything on the site that lists,
 * counts, or maps the branches reads from here.
 */
export const branches: Branch[] = [
  {
    id: 'korea',
    name: 'IES Korea',
    country: 'South Korea',
    inCountry: 'South Korea',
    established: '2023',
    crest: crestKorea,
    summary: 'Student-led programs, events, and school chapters in Korea, where IES began.',
    linkLabel: 'Visit ie-society.com',
    href: 'https://ie-society.com/',
    domain: 'ie-society.com',
    instagram: 'ies.kr',
    map: { x: 1028, y: 182 },
  },
  {
    id: 'united-states',
    name: 'IES United States',
    country: 'United States',
    inCountry: 'the United States',
    established: '2026',
    crest: crestUnitedStates,
    summary: 'Student-led programs, events, and school chapters in the United States.',
    linkLabel: 'Visit iesusa.space',
    href: 'https://iesusa.space/',
    domain: 'iesusa.space',
    instagram: 'ies.us',
    map: { x: 212, y: 175 },
  },
  {
    id: 'united-kingdom',
    name: 'IES United Kingdom',
    country: 'United Kingdom',
    inCountry: 'the United Kingdom',
    established: '2026',
    crest: crestUnitedKingdom,
    summary: 'Connecting students in the UK through ethics, education, leadership, and civic engagement.',
    linkLabel: 'Visit the IES UK website',
    href: 'https://iesunitedkingdom.lovable.app/',
    domain: 'iesunitedkingdom.lovable.app',
    map: { x: 520, y: 112 },
  },
]

export const instagramUrl = (handle: string) => `https://www.instagram.com/${handle}/`

export const branchById = (id: string | undefined) => branches.find((b) => b.id === id)

/** The in-page anchors. `id` is the section's element id on the home page. */
export const sectionNav = [
  { id: 'purpose', label: 'About' },
  { id: 'branches', label: 'Branches' },
  { id: 'work', label: 'Our work' },
  { id: 'council', label: 'Leadership' },
  { id: 'how-we-work', label: 'How we work' },
] as const

export const legalNav = [
  { label: 'Privacy Policy', href: '/privacy' },
  { label: 'Terms of Use', href: '/terms' },
  { label: 'Participant Safety', href: '/participant-safety' },
]
