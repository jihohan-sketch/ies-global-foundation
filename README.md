# IES Global Foundation — Website

The website of IES Global Foundation, which connects the IES branches in Korea,
the United States, and the United Kingdom, gives them tasks, helps them plan,
and funds their work.

> **Read [REVIEW.md](./REVIEW.md) before publishing.** It lists the facts that
> still need confirmation from the project owner.

## Running it

```bash
npm install
npm run dev
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server at <http://localhost:5173> |
| `npm run build` | Regenerates the sitemap, typechecks, builds to `dist/` |
| `npm run preview` | Serves the production build locally |
| `npm run typecheck` | TypeScript only |
| `npm run lint` | oxlint |

Stack: React 19, TypeScript, Vite, Tailwind CSS v4, React Router.

## Editing content

| What | Where |
| --- | --- |
| Home page wording | `src/content/home.ts` |
| **Events, photographs, films** (gallery, timeline, branch pages) | `src/content/events.ts` |
| People (Council, executive team, branch presidents) | `src/content/leadership.ts` |
| Branches, contact address, navigation, page title/description | `src/content/site.ts` |
| Policy pages | `src/content/legal.ts` |
| Retired routes and where they redirect | `src/content/redirects.json` (mirror changes into `vercel.json`) |

### Adding an event to the gallery

1. Put the photographs in `src/assets/activities/<event-id>/`. Any size: they
   are resized and compressed when the site is built.
2. Add an entry at the top of the list in `src/content/events.ts`: title,
   `branch` (`korea`, `united-states`, or `united-kingdom`), `theme`, date, one
   sentence, and a description (`alt`) for each photograph. For a film, add its
   YouTube ID under `videos`.

The gallery, its filters and counts, and the branch's own page update from that
entry. The first UK or US event replaces that branch's placeholder. To feature
an event on the home page timeline, add its id to `timeline.events` in
`src/content/home.ts`.

Do not add photographs in which young children can be recognized without their
guardians' and the host center's agreement.

### People

Each person is one record in `src/content/leadership.ts`. A record renders only
when `approved: true`, and each field renders only when it is filled in, so a
missing fact never leaves a broken layout.

- `category` decides where a person appears: `council-active` and
  `council-alumni` (the Council roster), `founding` (Founding leadership),
  `executive` (Executive Leadership Team row, below the Council: officers
  who support the organization but aren't Council members), and
  `branch-representative` (National branch leadership, by country).
- Everyone published gets a profile page at `/leadership/<id>`.
- `formerRoles[].years` is for **verified** service years only. Never derive
  them from graduation years.
- Portraits go in `src/assets/leadership/` and are referenced as
  `photo: '/leadership/<file>.jpg'`. Only use a photo whose identity is
  confirmed. Portraits from the previous site that are not in use are kept in
  `assets-archive/` (outside the build).

## Structure

```
src/
  pages/Home.tsx          Hero, Purpose, Branches, Work, Marquee, Timeline, Council, HowWeWork
  pages/Gallery.tsx       All photographs and films, filtered by branch, type, event, year
  pages/Branch.tsx        One template for all three branches (/branches/<id>)
  pages/Profile.tsx       One person (/leadership/<id>)
  pages/Contact.tsx       Contact form (Web3Forms), email, branch links
  pages/LegalPage.tsx     Privacy, Terms, Participant Safety
  components/home/        One file per home-page section, plus PersonCard
  components/layout/      Header, Footer, Layout, Intro (the opening)
  lib/flight.ts           The dove's flight path and timing
  lib/dove.ts             Bends the dove artwork: wing beats, tail, head, turns
  lib/silk.ts             The cloth simulation and the lettering on it
```

## Motion

All interaction runs on a small in-house engine, with no animation library.

| What | Where |
| --- | --- |
| Scroll loop, scroll-progress and media-query hooks, reveal observer | `src/lib/motion.ts` |
| Word/letter reveals, magnetic buttons, counters, drag rails, lightbox, page-transition links, hero particles | `src/components/motion/` |
| All motion CSS (reveals, buttons, header, sheets, keyframes) | `src/index.css`, "Interaction & motion" |

Rules the code keeps:

- Anything that starts hidden is hidden only under `html.motion-ok`, which is
  added when JavaScript runs and the visitor has not asked for reduced motion.
- Reduced motion, touch screens and narrow or short windows get static
  versions of the pinned sections (`PinnedTimeline` → `RailTimeline`;
  `HowWeWork` steps become buttons). Content is identical in both.
- Mark an element `data-reveal="up" | "clip"` to have it enter on scroll;
  stagger with `style={{ '--d': '120ms' }}`. For `clip`, put the attribute on
  a wrapper: the clip applies to its child.
### The opening

Plays once per browser session; "Replay the opening" in the footer shows it
again. `TEMPO` in `src/lib/flight.ts` slows down or speeds up the whole piece.
It never runs under reduced motion.

## Forms

`src/components/sections/ContactForm.tsx` posts to **Web3Forms**, which emails
the submission to the inbox the access key belongs to. If that fails, the
visitor gets a pre-filled `mailto:` draft. The key in `src/lib/forms.ts` is a
public identifier, not a secret; set `VITE_WEB3FORMS_KEY` to rotate it.

## Deploying

Static build, hosted on Vercel. `vercel.json` rewrites every path to
`/index.html` (client-side routing), sends the security headers, and redirects
the previous site's routes to the matching home-page section. The redirects are
currently temporary (`permanent: false`); switch them to permanent once the
redesign is approved.

The absolute origin used by the canonical link, Open Graph tags, sitemap, and
robots.txt is resolved at build time by `scripts/site-origin.mjs`
(`SITE_ORIGIN` → `VERCEL_PROJECT_PRODUCTION_URL` → `VERCEL_URL` → fallback).
Set `SITE_ORIGIN` once a custom domain is live.
