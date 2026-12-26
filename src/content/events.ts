/**
 * EVENT LOG — the one file to edit when something happens.
 *
 * The Gallery, the timeline and "What students do" on the home page, and each
 * branch page are all built from this list. To add an event:
 *
 *   1. Put the photographs in `src/assets/activities/<event-id>/`.
 *   2. Copy an entry below, newest first, and fill it in.
 *
 * Nothing else needs changing: filters, counts, and pages follow the data, and
 * every image is resized and compressed at build time.
 *
 * Rules:
 *   - Leave out what is not known. No `date` means the event is listed as
 *     undated; it is never guessed.
 *   - `alt` describes what is in the frame, for people who cannot see it.
 *   - Do not add photographs in which young children can be recognized unless
 *     their guardians and the host center have agreed to publication.
 *   - Videos are YouTube IDs. Nothing loads from YouTube until someone presses
 *     play.
 *
 * Titles, dates, and summaries for 2025 to April 2026 are carried over from the
 * previous site's activity log, which followed ie-society.com.
 */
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
  date: string
}

export type EventTheme = 'forum' | 'service' | 'engagement'

export interface IesEvent {
  id: string
  title: string
  branch: BranchId
  theme: EventTheme
  /** ISO, as precise as is known: '2026-11' or '2026-04-02'. Used for order and year. */
  date?: string
  /** The date as shown. */
  dateLabel?: string
  location?: string
  summary: string
  photos: EventPhoto[]
  videos?: EventVideo[]
}

export const events: IesEvent[] = [
  {
    id: 'ymun-2026-community-fair',
    title: 'YMUN 2026 Community Fair',
    branch: 'korea',
    theme: 'engagement',
    date: '2026-11',
    dateLabel: 'November 2026',
    summary:
      'IES Korea students ran a stand at the YMUN 2026 community fair, talking visitors through the society’s forums, teaching, and leadership work.',
    photos: [
      {
        src: '/activities/ymun-2026-community-fair/team-boards.jpg',
        alt: 'Five IES students posing with the society’s two display boards, between the “Join IES” and “Ethics in Action” banners.',
      },
      {
        src: '/activities/ymun-2026-community-fair/booth-crowd.jpg',
        alt: 'Visitors crowding around the IES stand while students explain the display boards.',
      },
      {
        src: '/activities/ymun-2026-community-fair/booth-visitors.jpg',
        alt: 'IES students behind their table talking with visitors, with leaflets laid out along the table.',
      },
      {
        src: '/activities/ymun-2026-community-fair/team-banners.jpg',
        alt: 'Five IES students in suits raising their fists in front of the society’s banners.',
      },
      {
        src: '/activities/ymun-2026-community-fair/display-boards.jpg',
        alt: 'An IES student holding up both of the society’s display boards.',
      },
      {
        src: '/activities/ymun-2026-community-fair/banners.jpg',
        alt: 'The IES Korea banners at the fair: “Ethics in Action” and “Join IES”, listing ethics forums, teaching and leadership.',
      },
      {
        src: '/activities/ymun-2026-community-fair/booth-table.jpg',
        alt: 'The IES stand set up before the fair, with display boards and rows of leaflets.',
      },
      {
        src: '/activities/ymun-2026-community-fair/trio-banners.jpg',
        alt: 'Three IES students standing between the society’s banners.',
      },
    ],
  },
  {
    id: 'camp-humphreys-cadets',
    title: 'Second Meeting with General Lombardo and Cadets',
    branch: 'korea',
    theme: 'engagement',
    date: '2026-04-02',
    dateLabel: 'April 2, 2026',
    location: 'Camp Humphreys, Pyeongtaek',
    summary:
      'A second working meeting with Major General Charles Lombardo and cadets, continuing the military and leadership ethics partnership begun at the 2025 forum.',
    photos: [
      {
        src: '/activities/camp-humphreys-cadets/delegation.jpg',
        alt: 'Six IES students with Major General Charles Lombardo, photographed between the United States flag and unit colors at Camp Humphreys.',
      },
      {
        src: '/activities/camp-humphreys-cadets/discussion.jpg',
        alt: 'Two IES students in suits speaking with a US Army officer in the lobby of a building at Camp Humphreys.',
      },
      {
        src: '/activities/camp-humphreys-cadets/briefing.jpg',
        alt: 'IES students seated at desks with laptops and papers during a briefing session.',
      },
      {
        src: '/activities/camp-humphreys-cadets/table.jpg',
        alt: 'Students and US Army officers around a conference table with laptops and papers during the working session.',
      },
      {
        src: '/activities/camp-humphreys-cadets/session.jpg',
        alt: 'The conference table from the far side of the room as the session runs.',
      },
    ],
  },
  {
    id: 'environmental-ethics-forum',
    title: 'Fourth Ethics Forum — Environmental Ethics',
    branch: 'korea',
    theme: 'forum',
    date: '2026-03',
    dateLabel: 'March 2026',
    location: 'Nowon-gu Council Main Conference Hall, Seoul',
    summary:
      'The fourth in the Ethics Forum series, held in a council chamber with Minister Sunghwan Kim, on ethical policy for a sustainable future.',
    photos: [
      {
        src: '/activities/environmental-ethics-forum/assembly.jpg',
        alt: 'Ten IES students standing with Minister Sunghwan Kim beneath a banner reading “Environmental Ethics Forum — Ethical Policy for a Sustainable Future”.',
      },
      {
        src: '/activities/environmental-ethics-forum/chamber.jpg',
        alt: 'IES students seated at the desks of a council chamber with printed briefs and microphones in front of them.',
      },
      {
        src: '/activities/environmental-ethics-forum/delegates.jpg',
        alt: 'Two IES students at a council desk, one speaking into a microphone while the other reads from a brief.',
      },
      {
        src: '/activities/environmental-ethics-forum/group.jpg',
        alt: 'The forum participants photographed together in the council chamber at the close of the session.',
      },
      {
        src: '/activities/environmental-ethics-forum/podium.jpg',
        alt: 'Two IES students speaking from the chamber\'s twin podiums.',
      },
      {
        src: '/activities/environmental-ethics-forum/speaking.jpg',
        alt: 'An IES student speaking into a desk microphone from the council benches.',
      },
      {
        src: '/activities/environmental-ethics-forum/desk.jpg',
        alt: 'An IES student at a council desk with the session\'s printed papers.',
      },
      {
        src: '/activities/environmental-ethics-forum/standing.jpg',
        alt: 'Participants standing in the council chamber, with a seated guest in the foreground.',
      },
      {
        src: '/activities/environmental-ethics-forum/minister.jpg',
        alt: 'Participants gathered at the council desks with Minister Sunghwan Kim.',
      },
    ],
    videos: [
      { youtubeId: 'MXNhsB-9ZJI', title: 'Environmental Ethics Forum (IES 2026)', date: '2026-03-28' },
      { youtubeId: '06QSiOUkqZ4', title: 'IES Environmental Ethics Forum (Ryan Cha & Joseph Kang Opening Remarks)', date: '2026-03-28' },
      { youtubeId: '1S5eHcMdkh4', title: 'IES Environmental Ethics Forum (Student Questions)', date: '2026-03-28' },
      { youtubeId: 'N-DZGDrUFdo', title: 'IES Environmental Ethics Forum (Minister Responses)', date: '2026-03-28' },
    ],
  },
  {
    id: 'cherry-blossom-ball',
    title: 'ROK–US Cherry Blossom Ball',
    branch: 'korea',
    theme: 'engagement',
    location: 'Seoul',
    summary:
      'IES was invited to the annual ROK–US Cherry Blossom Ball, at the request of Major General Charles Lombardo, to recognize selected individuals in the line of service.',
    photos: [
      {
        src: '/activities/cherry-blossom-ball/ceremony.jpg',
        alt: 'Seven IES students holding certificates on stage between two US Army officers, with US, Korean and command flags behind them.',
      },
      {
        src: '/activities/cherry-blossom-ball/delegation.jpg',
        alt: 'The IES delegation in formal dress outside the venue at night, with UN, Korean and US flags flying behind them.',
      },
      {
        src: '/activities/cherry-blossom-ball/reception.jpg',
        alt: 'IES students seated at a banquet table during the reception.',
      },
      {
        src: '/activities/cherry-blossom-ball/presentation.jpg',
        alt: 'Certificates being presented on stage, with US and Korean officers and command flags.',
      },
      {
        src: '/activities/cherry-blossom-ball/officers.jpg',
        alt: 'An IES student with a Republic of Korea officer in dress uniform at the ball.',
      },
      {
        src: '/activities/cherry-blossom-ball/guests.jpg',
        alt: 'An IES student seated with a senior officer in white dress uniform.',
      },
    ],
  },
  {
    id: 'ymun-korea-community-fair',
    title: 'Yale Model United Nations Korea XIII Community Fair',
    branch: 'korea',
    theme: 'engagement',
    date: '2025-11-29',
    dateLabel: 'November 29, 2025',
    summary:
      'IES took part in YMUN Korea XIII as a nonprofit partner organization and ran a stand at its annual community fair.',
    photos: [
      {
        src: '/activities/ymun-korea-community-fair/fair.jpg',
        alt: 'An IES student presenting the society\'s display boards at the community fair stand.',
      },
      {
        src: '/activities/ymun-korea-community-fair/founders.jpg',
        alt: 'The two IES co-founders behind the society\'s stand, with display boards and pin badges laid out on the table.',
      },
    ],
  },
  {
    id: 'national-assembly-petition',
    title: 'National Assembly Petition',
    branch: 'korea',
    theme: 'engagement',
    date: '2025-11',
    dateLabel: 'November – December 2025',
    location: 'National Assembly of the Republic of Korea',
    summary:
      'A formal petition to the National Assembly on the regulation of generative AI use by children under twelve, open for consent for thirty days.',
    photos: [
      {
        src: '/activities/national-assembly-petition/petition.jpg',
        alt: 'The National Assembly petition record, showing the title “Petition regarding regulation of the use of generative AI by children under 12 years of age”, a consent period of 2025-11-06 to 2025-12-06, and 514 individuals.',
      },
      {
        src: '/activities/national-assembly-petition/assembly.jpg',
        alt: 'The briefing room podium of the National Assembly of the Republic of Korea, flanked by the national flag and the Assembly standard.',
      },
    ],
    videos: [
      { youtubeId: 'GQd7elEWRvs', title: '한국은 왜 아직 ‘아동 AI 보호법’이 없을까?', date: '2025-11-08' },
      { youtubeId: 'aVx4cMYKgJo', title: '왜 지금 우리가 나서야 하는가', date: '2025-11-13' },
      { youtubeId: 'UMKGSFwT6pk', title: 'AI는 아이들의 친구가 아닙니다', date: '2025-11-13' },
      { youtubeId: 'Va6n96n3Nzo', title: 'AI는 아이들의 뇌를 어떻게 바꾸는가', date: '2025-11-13' },
      { youtubeId: 'NYinuX-zMKQ', title: '이건 기술의 문제가 아니라, 사회의 책임입니다', date: '2025-11-13' },
    ],
  },
  {
    id: 'military-ethics-forum',
    title: 'Third Ethics Forum — Military and Leadership Ethics',
    branch: 'korea',
    theme: 'forum',
    date: '2025-09-26',
    dateLabel: 'September 26, 2025',
    summary:
      'The third Ethics Forum, on leadership and governance ethics, with US Army Major General Charles Lombardo.',
    photos: [
      {
        src: '/activities/military-ethics-forum/delegation.jpg',
        alt: 'Three IES students standing with Major General Charles Lombardo after the forum.',
      },
      {
        src: '/activities/military-ethics-forum/meeting.jpg',
        alt: 'IES students seated around a meeting table with laptops during the leadership ethics session.',
      },
    ],
  },
  {
    id: 'guro-happy-childrens-center',
    title: 'Guro Happy Children’s Center',
    branch: 'korea',
    theme: 'service',
    date: '2025-09',
    dateLabel: 'Since September 2025',
    location: 'Guro-gu, Seoul',
    summary:
      'A standing volunteer partnership with a children’s center serving multicultural families in Guro-gu, running lessons and activity sessions.',
    photos: [
      {
        src: '/activities/guro-happy-childrens-center/lesson.jpg',
        alt: 'An IES volunteer teaching at a whiteboard while around ten children sit on the floor of the center watching.',
      },
    ],
  },
  {
    id: 'nanoom-korea-scholarship',
    title: 'Nanoom Korea Education Scholarship Initiative',
    branch: 'korea',
    theme: 'service',
    date: '2025-08-13',
    dateLabel: 'August 13–14, 2025',
    location: 'Saint Paul Preparatory Seoul',
    summary:
      'IES fully funded a ₩1,000,000 scholarship for the education of disadvantaged students, presented jointly with Nanoom Korea.',
    photos: [
      {
        src: '/activities/nanoom-korea-scholarship/presentation.jpg',
        alt: 'IES students and a Nanoom Korea representative holding a banner reading “IES x 나눔코리아 글로벌 인재육성 장학금 전달식”, dated 2025.08.14.',
      },
      {
        src: '/activities/nanoom-korea-scholarship/assembly.jpg',
        alt: 'A speaker addressing seated students in a school gymnasium during the scholarship event.',
      },
      {
        src: '/activities/nanoom-korea-scholarship/ceremony.jpg',
        alt: 'An IES student speaking at a lectern in front of a screen showing the scholarship presentation title.',
      },
      {
        src: '/activities/nanoom-korea-scholarship/recipients.jpg',
        alt: 'A presenter addressing the audience during the scholarship handover.',
      },
      {
        src: '/activities/nanoom-korea-scholarship/banner.jpg',
        alt: 'A speaker beside the scholarship presentation banner in the school gymnasium.',
      },
      {
        src: '/activities/nanoom-korea-scholarship/group.jpg',
        alt: 'Students and Nanoom Korea representatives with the scholarship banner in the gymnasium.',
      },
      {
        src: '/activities/nanoom-korea-scholarship/audience.jpg',
        alt: 'Students seated in rows listening during the scholarship event.',
      },
    ],
  },
  {
    id: 'ai-technology-ethics-forum',
    title: 'Second Ethics Forum — AI and Technology Ethics',
    branch: 'korea',
    theme: 'forum',
    date: '2025-08-09',
    dateLabel: 'August 9–10, 2025',
    summary:
      'The second Ethics Forum, on military and AI ethics, with a retired Republic of Korea Air Force general as guest speaker.',
    photos: [
      {
        src: '/activities/ai-technology-ethics-forum/lecture.jpg',
        alt: 'The guest speaker addressing seated students, with a slide behind him introducing his forty-year Air Force career.',
      },
      {
        src: '/activities/ai-technology-ethics-forum/briefing.jpg',
        alt: 'Students seated in the hall watching the speaker\'s introductory slide.',
      },
      {
        src: '/activities/ai-technology-ethics-forum/audience.jpg',
        alt: 'A view from the back of the hall over the audience towards the lit stage and screen.',
      },
      {
        src: '/activities/ai-technology-ethics-forum/group.jpg',
        alt: 'Forum participants and guests photographed together in the hall.',
      },
    ],
  },
  {
    id: 'un-human-rights-office-visit',
    title: 'UN Human Rights Office Visit',
    branch: 'korea',
    theme: 'engagement',
    date: '2025-06-25',
    dateLabel: 'June 25–26, 2025',
    location: 'UN Office of the High Commissioner for Human Rights, Seoul',
    summary:
      'IES was invited to the UN Human Rights Office of the High Commissioner in Seoul over two days, an opportunity arranged by then-partner Peace Makers Korea.',
    photos: [
      {
        src: '/activities/un-human-rights-office-visit/delegation.jpg',
        alt: 'Four IES students in formal dress in front of a UN-branded backdrop at the OHCHR office in Seoul.',
      },
      {
        src: '/activities/un-human-rights-office-visit/briefing.jpg',
        alt: 'Three IES students standing with an OHCHR staff member in front of the UN backdrop.',
      },
      {
        src: '/activities/un-human-rights-office-visit/office.jpg',
        alt: 'The IES group photographed with OHCHR staff during the two-day visit.',
      },
    ],
  },
  {
    id: 'bioethics-forum',
    title: 'First Ethics Forum — Bioethics',
    branch: 'korea',
    theme: 'forum',
    date: '2025-03-27',
    dateLabel: 'March 27, 2025',
    summary:
      'The first Ethics Forum, on medical and biomedical ethics, with a practicing physician as guest speaker.',
    photos: [
    ],
  },
  {
    id: 'jiguchon-childrens-center',
    title: 'Jiguchon Children’s Center',
    branch: 'korea',
    theme: 'service',
    date: '2025-01-11',
    dateLabel: 'Since January 11, 2025',
    location: 'Seoul',
    summary:
      'A fortnightly volunteer program at a children’s center for multicultural families, teaching Korean policy and the ethical principles behind it.',
    photos: [
      {
        src: '/activities/jiguchon-childrens-center/classroom.jpg',
        alt: 'Four IES volunteers presenting to children at the center, who are seated with their backs to the camera.',
      },
      {
        src: '/activities/jiguchon-childrens-center/group.jpg',
        alt: 'IES volunteers presenting beside a projected slide at the center.',
      },
      {
        src: '/activities/jiguchon-childrens-center/screen.jpg',
        alt: 'Two IES volunteers presenting a slide on road safety for children.',
      },
    ],
  },
  {
    id: 'nanoom-korea-partnership',
    title: 'Service with Nanoom Korea',
    branch: 'korea',
    theme: 'service',
    date: '2025-01-11',
    dateLabel: 'Since January 11, 2025',
    summary:
      'A standing partnership with Nanoom Korea covering service visits and the funding of education scholarships.',
    photos: [
      {
        src: '/activities/nanoom-korea-partnership/meeting.jpg',
        alt: 'IES students seated around a meeting table with a Nanoom Korea representative speaking, the walls behind him covered with photographs of the organization\'s work.',
      },
      {
        src: '/activities/nanoom-korea-partnership/visit.jpg',
        alt: 'An IES volunteer in a Nanoom Korea vest assisting an elderly resident during a home visit.',
      },
      {
        src: '/activities/nanoom-korea-partnership/handover.jpg',
        alt: 'An IES volunteer in a Nanoom Korea vest washing up during a kitchen service shift.',
      },
      {
        src: '/activities/nanoom-korea-partnership/home-visit.jpg',
        alt: 'IES volunteers seated on the floor with residents during a home visit.',
      },
      {
        src: '/activities/nanoom-korea-partnership/outdoor.jpg',
        alt: 'Volunteers in protective aprons gathered outdoors in winter.',
      },
      {
        src: '/activities/nanoom-korea-partnership/loading.jpg',
        alt: 'Volunteers handling a stack of coal briquettes during an outdoor winter delivery.',
      },
      {
        src: '/activities/nanoom-korea-partnership/serving.jpg',
        alt: 'Volunteers plating and serving food.',
      },
      {
        src: '/activities/nanoom-korea-partnership/team.jpg',
        alt: 'IES volunteers in Nanoom Korea vests photographed together.',
      },
      {
        src: '/activities/nanoom-korea-partnership/crates.jpg',
        alt: 'Volunteers beside stacked coal briquettes during an outdoor winter delivery.',
      },
      {
        src: '/activities/nanoom-korea-partnership/kitchen.jpg',
        alt: 'An IES volunteer working at the kitchen counter during a service shift.',
      },
    ],
  },
]

/** Films about the organization itself, from the IES YouTube channel. */
export const organizationVideos: EventVideo[] = [
  { youtubeId: '73PdmuED4ik', title: 'Who We Are | Interscholastic Ethics Society (IES)', date: '2026-07-26' },
  { youtubeId: '4RTfS-7dPWs', title: 'Jaesuh Shin — The Vision Behind IES', date: '2026-03-02' },
  { youtubeId: '9Est-ZE0e3A', title: 'Introducing the Interscholastic Ethics Society | A Three-Year Journey in Applied Ethics', date: '2026-02-06' },
  { youtubeId: 'fLin_u1ADxA', title: '2026 New Year Address | IES Co-Founder Joseph Hahmmin Kang', date: '2026-01-01' },
  { youtubeId: 'cGLEUMniGrk', title: 'Passing the Torch | IES Handover & 2026 Address', date: '2025-12-22' },
  { youtubeId: 'q2bHOkfVyGU', title: 'Interscholastic Ethics Society | Building a Movement for Change', date: '2025-09-06' },
]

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
