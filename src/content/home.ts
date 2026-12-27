/**
 * Home page copy. Edit wording here; the components only lay it out.
 * Events, news, people, branches, and figures are edited at /admin and live in
 * src/content/data/.
 */
import type { EventTheme } from './events'

/**
 * A photograph from IES's own work. `src` is a path under src/assets; `alt`
 * describes what is in the frame; `caption` names the event and place.
 */
export interface Photo {
  src: string
  alt: string
  caption: string
}

export const hero = {
  eyebrow: 'Korea · United States · United Kingdom',
  headline: 'One foundation. Three countries.',
  photo: {
    src: '/activities/environmental-ethics-forum/assembly.jpg',
    alt: 'Ten IES students standing with Minister Sunghwan Kim beneath a banner reading “Environmental Ethics Forum — Ethical Policy for a Sustainable Future”.',
    caption: 'Fourth Ethics Forum, Nowon-gu Council, Seoul, March 2026',
  } satisfies Photo,
  body: 'IES Global Foundation connects the student-led IES branches in Korea, the United States, and the United Kingdom. We give them tasks, help them plan, and fund their work.',
  primary: { label: 'Explore the branches', to: '/#branches' },
  secondary: { label: 'Join IES', to: '/join' },
}

export const purpose = {
  heading: 'What the Foundation does',
  paragraphs: [
    'IES began in Seoul in 2023 as the Interscholastic Ethics Society: students who wanted to argue hard questions in public, then act on what they decided. Today it has national branches in three countries.',
    'IES Global Foundation is what joins them. We connect the branches with one another, give them tasks to carry out, help them outline and plan the work, and provide funds to make it happen.',
    'Each branch is led by students in its own country. The Foundation makes sure that none of them works alone.',
  ],
  aim: 'We connect three countries, set the work in motion, and give students what they need to finish it.',
  photos: [
    {
      src: '/activities/environmental-ethics-forum/chamber.jpg',
      alt: 'IES students seated at the desks of a council chamber with printed briefs and microphones in front of them.',
      caption: 'Fourth Ethics Forum, Nowon-gu Council, Seoul, March 2026',
    },
    {
      src: '/activities/un-human-rights-office-visit/office.jpg',
      alt: 'The IES group photographed with OHCHR staff during a two-day visit.',
      caption: 'UN Human Rights Office visit, Seoul, June 2025',
    },
  ] satisfies Photo[],
}

export const branchesCopy = {
  heading: 'Three branches, one network',
  intro:
    'Each national branch leads its own student community. The Foundation connects all three and backs their work.',
}

export const impactCopy = { heading: 'What it adds up to' }

export const latestCopy = {
  heading: 'News and stories',
  events: 'On the calendar',
  noEvents: 'No new dates have been announced yet. They will appear here as soon as a branch confirms them.',
}

/** "What students do": three kinds of work, each laid out its own way. */
export const work: Record<EventTheme, { heading: string; intro: string }> & { heading: string; intro: string } = {
  heading: 'What students do',
  intro: 'Forums, service, and public engagement, planned and run by students.',
  forum: {
    heading: 'They argue hard questions in public',
    intro: 'The Ethics Forum series puts students in the room with the people who carry the decisions.',
  },
  service: {
    heading: 'They show up, and come back',
    intro:
      'Standing partnerships with community organizations: home visits, winter deliveries, lessons, and scholarships.',
  },
  engagement: {
    heading: 'They take it to institutions',
    intro: 'From a petition to the National Assembly to the UN Human Rights Office in Seoul.',
  },
}

/**
 * Timeline entries that are not events in events.ts. `after` places the entry
 * directly after that date in the sequence.
 */
export const milestones = [
  {
    date: '2023-04-20',
    label: 'April 20, 2023',
    title: 'IES is founded in Seoul',
    body: 'Jaesuh Joshua Shin and Joseph Hahmmin Kang start the Interscholastic Ethics Society.',
    crests: ['korea'],
  },
  {
    date: '2026-01',
    label: '2026',
    title: 'Two new national branches',
    body: 'IES United States and IES United Kingdom join IES Korea, and IES becomes a network of three countries.',
    crests: ['united-states', 'united-kingdom'],
  },
] as const

export const timeline = {
  heading: 'From one city to three countries',
  intro: 'How IES has grown since 2023.',
  /** Events from events.ts that appear on the timeline, with the photograph to use. */
  events: [
    { id: 'nanoom-korea-partnership', photo: 0 },
    { id: 'bioethics-forum' },
    { id: 'un-human-rights-office-visit', photo: 0 },
    { id: 'ai-technology-ethics-forum', photo: 3 },
    { id: 'nanoom-korea-scholarship', photo: 0 },
    { id: 'military-ethics-forum', photo: 0 },
    { id: 'national-assembly-petition', photo: 1 },
    { id: 'environmental-ethics-forum', photo: 3 },
    { id: 'camp-humphreys-cadets', photo: 0 },
    { id: 'ymun-2026-community-fair', photo: 0 },
  ] as { id: string; photo?: number }[],
}

export const council = {
  heading: 'IES Leadership Council',
  subtitle: 'The people who lead the Foundation',
  status: 'Council formation in progress',
  intro:
    'The Leadership Council directs the Foundation’s work across Korea, the United States, and the United Kingdom.',
  contribution:
    'Its members set tasks for the branches, help them plan, and decide how the Foundation supports what they do.',
  foundingLabel: 'Founding leadership',
  membersLabel: 'Council members',
  alumniLabel: 'Alumni members',
  executiveLabel: 'Executive Leadership Team',
  branchLabel: 'National branch leadership',
}

/** The four things the Foundation does for the branches. */
export const howWeWork = {
  heading: 'How the Foundation works',
  steps: [
    {
      title: 'Connect',
      body: 'We bring the branches in Korea, the United States, and the United Kingdom together as one network.',
    },
    {
      title: 'Set the task',
      body: 'We give each branch clear work to take on, so that effort in three countries adds up.',
    },
    {
      title: 'Plan together',
      body: 'We help branches outline the work: what it is for, who does what, and what it needs.',
    },
    {
      title: 'Fund the work',
      body: 'We provide funds, so that a good plan becomes something students can carry out.',
    },
  ],
  questions: [
    {
      q: 'Who runs each branch?',
      a: 'Students do. Each national branch has its own student leadership and runs its own programs. The Foundation gives direction, planning help, and funding.',
    },
    {
      q: 'I want to join, or start something at my school. Who do I ask?',
      a: 'Start on the Join page. It takes you to the branch in your country, which runs its own programs, events, chapters, and membership.',
    },
  ],
  closing: 'Students lead the work. We make sure they have what it takes.',
}

export const closingCta = {
  heading: 'Talk to the Foundation',
  body: 'Questions about the Foundation, its Leadership Council, or support for a branch come here. To become a member or start a chapter, use the Join page.',
  primary: { label: 'Contact the Foundation', href: '/contact' },
}
