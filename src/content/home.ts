/**
 * Home page copy. Edit wording here; the components only lay it out.
 */

/**
 * A photograph from IES's own work. `src` is a path under src/assets; `alt`
 * describes what is in the frame; `caption` names the event and place. Alt
 * text and captions are carried over from the previous site's activity log.
 */
export interface Photo {
  src: string
  alt: string
  caption: string
}

const environmentalForum = 'Fourth Ethics Forum, Nowon-gu Council, Seoul, March 2026'
const nanoom = 'Volunteering with Nanoom Korea, IES Korea'
/** Caption follows the Drive folder's own name for the event. */
const ymunFair = 'IES stand, YMUN 2026 Community Fair, November 2026'

export const hero = {
  eyebrow: 'IES Global Foundation',
  headline: 'Keeping IES strong beyond graduation.',
  photo: {
    src: '/activities/environmental-ethics-forum/assembly.jpg',
    alt: 'Ten IES students standing with Minister Sunghwan Kim beneath a banner reading “Environmental Ethics Forum — Ethical Policy for a Sustainable Future”.',
    caption: environmentalForum,
  } satisfies Photo,
  body: 'IES Global Foundation connects our national branches and brings together founders and former leaders to support the students who lead next.',
  primary: { label: 'Meet the Leadership Council', anchor: 'council' },
  secondary: { label: 'Explore our branches', anchor: 'branches' },
}

export const purpose = {
  heading: 'Why the Foundation exists',
  paragraphs: [
    'IES began in Korea. As our community grew in the United States, students needed opportunities they could lead where they lived. IES United States gave them a home for their own events, chapters, and ideas.',
    'Growth also raised a longer-term question: what happens when the people leading IES graduate?',
    'IES Global Foundation provides the structure for leadership to continue across those transitions. National branches remain led by current students, while former leaders can pass on experience, preserve important relationships and records, and support the next team.',
  ],
  aim: 'Our aim is for every incoming leader to inherit a functioning organization and people they can turn to for help.',
  photos: [
    {
      src: '/activities/environmental-ethics-forum/chamber.jpg',
      alt: 'IES students seated at the desks of a council chamber with printed briefs and microphones in front of them.',
      caption: environmentalForum,
    },
    {
      src: '/activities/environmental-ethics-forum/podium.jpg',
      alt: 'Two IES students speaking from the chamber’s twin podiums.',
      caption: environmentalForum,
    },
  ] satisfies Photo[],
}

/**
 * The photo reel between Branches and the Council: students' work as it
 * happens. Programs themselves are described on the branch sites.
 */
export const reel = {
  heading: 'The work students lead',
  intro:
    'Forums, service, and partnerships are planned and run by students. These are a few of the rooms they have led.',
  photos: [
    {
      src: '/activities/ymun-2026-community-fair/team-boards.jpg',
      alt: 'Five IES students posing with the society’s two display boards, between the “Join IES” and “Ethics in Action” banners.',
      caption: ymunFair,
    },
    {
      src: '/activities/ymun-2026-community-fair/banners.jpg',
      alt: 'The IES Korea banners at the fair: “Ethics in Action” and “Join IES”, listing ethics forums, teaching and leadership.',
      caption: ymunFair,
    },
    {
      src: '/activities/ymun-2026-community-fair/booth-crowd.jpg',
      alt: 'Visitors crowding around the IES stand while students explain the display boards.',
      caption: ymunFair,
    },
    {
      src: '/activities/ymun-2026-community-fair/booth-visitors.jpg',
      alt: 'IES students behind their table talking with visitors, with leaflets laid out along the table.',
      caption: ymunFair,
    },
    {
      src: '/activities/ymun-2026-community-fair/team-banners.jpg',
      alt: 'Five IES students in suits raising their fists in front of the society’s banners.',
      caption: ymunFair,
    },
    {
      src: '/activities/ymun-2026-community-fair/display-boards.jpg',
      alt: 'An IES student holding up both of the society’s display boards.',
      caption: ymunFair,
    },
    {
      src: '/activities/environmental-ethics-forum/delegates.jpg',
      alt: 'Two IES students at a council desk, one speaking into a microphone while the other reads from a brief.',
      caption: environmentalForum,
    },
    {
      src: '/activities/nanoom-korea-partnership/team.jpg',
      alt: 'IES volunteers in Nanoom Korea vests photographed together.',
      caption: nanoom,
    },
    {
      src: '/activities/environmental-ethics-forum/group.jpg',
      alt: 'The forum participants photographed together in the council chamber at the close of the session.',
      caption: environmentalForum,
    },
  ] satisfies Photo[],
}

export const closingCta = {
  heading: 'Talk to the Foundation',
  body: 'Questions about the Foundation, the Leadership Council, or a leadership handover come here. For programs, events, and chapters, contact your national branch.',
  primary: { label: 'Contact the Foundation', href: '/contact' },
}

export const branchesCopy = {
  heading: 'Local leadership within a shared organization',
  intro:
    'Each national branch leads its own student community. The Foundation supports continuity, shared standards, and collaboration across the network.',
  closing:
    'Local teams shape opportunities around the needs of their communities, with support from the wider IES network.',
  presidentsLabel: 'Current branch leadership',
}

export const council = {
  heading: 'IES Leadership Council',
  subtitle: 'The founders and senior IES leaders',
  status: 'Council formation in progress',
  intro:
    'The Council is designed to bring together people who have helped lead IES and want to keep contributing after their terms end. As successive generations complete their service, the community of experience available to new leaders can grow.',
  contribution:
    'Members can mentor incoming presidents, support leadership handovers, preserve shared resources, and help the national branches work together.',
  foundingLabel: 'Founding leadership',
  membersLabel: 'Council members',
  alumniLabel: 'Alumni members',
  executiveLabel: 'Executive Leadership Team',
  closing:
    'A term in office can end while a person’s contribution continues. Each new generation can add its experience to the community supporting those who follow.',
}

export const continuity = {
  heading: 'How leadership continues',
  steps: [
    {
      title: 'Lead',
      body: 'Current students lead their branch, create opportunities, and develop younger leaders.',
    },
    {
      title: 'Prepare',
      body: 'Outgoing leaders document their work, organize resources, and prepare a usable handover.',
    },
    {
      title: 'Pass on responsibility',
      body: 'The incoming team takes operational responsibility with access to the people and materials it needs.',
    },
    {
      title: 'Keep contributing',
      body: 'Former leaders may join continuing Foundation service and help the next generation through the Council.',
    },
  ],
  returnLabel: 'Mentorship supports the next generation’s leadership',
  questions: [
    {
      q: 'Who leads the branch after a handover?',
      a: 'The incoming president and student team. Council members offer support and carry out agreed oversight while respecting the current team’s day-to-day authority.',
    },
    {
      q: 'What helps IES continue when someone steps back?',
      a: 'Shared records, prepared successors, reliable account access, and several people able to support each branch. Continuity should not depend on one individual being available forever.',
    },
  ],
  closing:
    'We want every generation to have the opportunity to lead IES and the support to pass it on.',
}

/**
 * The note-writing toy in the Continuity section. The examples are generic
 * handover advice written for this site, not quotations from anyone.
 */
export const handoverNote = {
  heading: 'A note for the next team',
  prompt: 'Every handover starts with something written down. Try one.',
  privacy: 'Nothing you type here is saved or sent anywhere. It stays on this page.',
  examples: [
    'Write down why, not just what.',
    'Introduce your successor to every partner by name.',
    'Leave the shared drive tidier than you found it.',
    'Start the handover long before your last month.',
    'Pass on the passwords, and the people.',
  ],
}
