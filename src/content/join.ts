/**
 * JOIN IES — the wording of the Join page.
 *
 * Only what IES has confirmed belongs here. Do not add benefits, positions,
 * certificates, or response times that a branch has not officially promised.
 * The branches' own sign-up forms are set on each branch (`applicationUrl`).
 */
import type { EventTheme } from './events'

export const joinBand = {
  heading: 'Bring your questions',
  body: 'IES is run by students, in three countries. Joining is free, and you do not need any experience to begin.',
  photo: {
    src: '/activities/ymun-2026-community-fair/team-boards.jpg',
    alt: 'Five IES students posing with the society’s two display boards, between the “Join IES” and “Ethics in Action” banners.',
  },
}

export const joinHero = {
  heading: 'Join IES',
  lead: 'Work through hard questions with other students, then act on what you decide. There is no fee and nothing you need to have done before.',
  photo: {
    src: '/activities/environmental-ethics-forum/delegates.jpg',
    alt: 'Two IES students at a council desk, one speaking into a microphone while the other reads from a brief.',
    caption: 'Fourth Ethics Forum, Nowon-gu Council, Seoul, March 2026',
  },
}

export const about = {
  heading: 'What you would be joining',
  body: [
    'The Interscholastic Ethics Society began in Seoul in 2023, when two high school students wanted a serious place to talk about ethics. It is now a network of student-led branches in Korea, the United States, and the United Kingdom.',
    'IES Global Foundation connects those branches. Members belong to the branch in their own country, which runs its own programs, events, and chapters.',
  ],
  mission: { label: 'Mission', text: 'Turn dialogue into service.' },
  vision: {
    label: 'Vision',
    text: 'Student-led chapters in every country IES reaches, each running its own programming to one shared standard.',
  },
}

/** What members do, each with a real example from the event files. */
export const takePart: { heading: string; intro: string; items: { theme: EventTheme; title: string; body: string; event: string; photo: number }[] } = {
  heading: 'What members take part in',
  intro: 'What is running depends on your branch and the time of year. These are things members have done.',
  items: [
    {
      theme: 'forum',
      title: 'Argue a question in public',
      body: 'Ethics Forums put students in a room with doctors, officers, and ministers. Members prepare the questions and ask them.',
      event: 'environmental-ethics-forum',
      photo: 5,
    },
    {
      theme: 'service',
      title: 'Serve, and keep coming back',
      body: 'Members teach at children’s centers, visit homes, and help with winter deliveries, alongside the organizations that run them.',
      event: 'nanoom-korea-partnership',
      photo: 7,
    },
    {
      theme: 'engagement',
      title: 'Take it to an institution',
      body: 'Members have petitioned the National Assembly in Seoul and visited the UN Human Rights Office there.',
      event: 'un-human-rights-office-visit',
      photo: 2,
    },
  ],
}

export const expect = {
  heading: 'What to expect',
  points: [
    { title: 'It is free', body: 'There is no cost to sign up, and no prerequisite.' },
    { title: 'Students run it', body: 'Every national branch has its own student leadership, and plans its own work.' },
    { title: 'You are part of three countries', body: 'The Foundation connects the branches, sets shared tasks, helps them plan, and funds their work.' },
  ],
  note: 'Leadership roles, chapter approval, and places at particular events are decided by each branch. Signing up does not guarantee them.',
}

export type PathwayId = 'member' | 'chapter' | 'school'

/** The ways in. `usesBranchForm`: the branch's own sign-up form takes this one, where there is one. */
export const pathways: { id: PathwayId; title: string; who: string; body: string; action: string; usesBranchForm?: boolean }[] = [
  {
    id: 'member',
    title: 'Become a member',
    who: 'For students',
    body: 'Sign up with the branch in your country. If your school already has a chapter, say so and the branch can point you to it.',
    action: 'Sign up',
    usesBranchForm: true,
  },
  {
    id: 'chapter',
    title: 'Start a chapter',
    who: 'For students whose school has none',
    body: 'Tell your branch about your school and who would start it with you. The branch will explain what it asks of a new chapter.',
    action: 'Ask about a chapter',
  },
  {
    id: 'school',
    title: 'Work with us',
    who: 'For schools, teachers, and organizations',
    body: 'Host a forum, support a chapter at your school, or suggest a project to do together.',
    action: 'Send an inquiry',
  },
]

export const process = {
  heading: 'How it works',
  steps: [
    { title: 'Choose your country', body: 'You join the branch where you live or study.' },
    { title: 'Fill in a short form', body: 'Your name, your school, how to reach you, and why you are interested.' },
    { title: 'Hear from the branch', body: 'Students in the branch read it and write to you by email.' },
    { title: 'Take part', body: 'Come to what is on next, and find the work that suits you.' },
  ],
}

export const apply = {
  heading: 'Start here',
  safety: 'If you are under 18, please let a parent, guardian, or teacher know that you are getting in touch.',
}
