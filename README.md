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
| `npm run build` | Checks the content, regenerates the sitemap, typechecks, builds to `dist/` |
| `npm run preview` | Serves the production build locally |
| `npm run typecheck` | TypeScript only |
| `npm run lint` | oxlint |
| `npm run content:check` | Checks every content file and explains any mistake |

Stack: React 19, TypeScript, Vite, Tailwind CSS v4, React Router.

## Editing content

### In the browser, at `/admin`

`/admin` is a content editor ([Sveltia CMS](https://sveltiacms.app)) for news,
events, photographs, films, impact figures, branches, and leadership. It has no
server, database, or password of its own: an editor signs in with a GitHub
access token, and each save is a commit to `main`, which redeploys the site in a
minute or two. Someone without write access to the repository can open the page
but cannot save.

**Giving someone access**

1. Repository owner: on GitHub, Settings → Collaborators → add the person.
2. The editor creates a token under GitHub → Settings → Developer settings →
   Personal access tokens, with an expiry date.
   - The repository owner can use a *fine-grained* token limited to this
     repository, with Contents: Read and write.
   - A collaborator on a personal account's repository has to use a *classic*
     token with the `public_repo` scope. That scope covers all their public
     repositories, so moving this repository to a GitHub organization, where
     fine-grained tokens work for everyone, is the better long-term setup.
3. Open `/admin`, choose **Sign In Using Access Token**, and paste it. Treat the
   token like a password. To end someone's access, remove them on GitHub.

The repository is **public**. Everything in it can be read by anyone, including
drafts and items marked hidden. Never put applications or personal data in it.

If a save breaks a rule (a photograph without a description, an event that ends
before it begins), the build stops, the live site stays as it was, and the
Vercel log names the file and the problem.

### Where everything lives

| What | Where |
| --- | --- |
| News and stories, one file each | `src/content/data/news/` |
| Events and programs, one file each | `src/content/data/events/` |
| People, one file each | `src/content/data/leadership/` |
| Branches: introduction, website, Instagram, sign-up form | `src/content/data/branches/` |
| **Impact figures** | `src/content/data/impact.json` |
| Films about IES that belong to no event | `src/content/data/films.json` |
| Home page wording | `src/content/home.ts` |
| Join page wording | `src/content/join.ts` |
| Contact address, navigation, page title/description | `src/content/site.ts` |
| Policy pages | `src/content/legal.ts` |
| Retired routes and where they redirect | `src/content/redirects.json` (mirror changes into `vercel.json`) |

The files in `data/` are what `/admin` edits. A file's name is its web address
(`news/petition-on-children-and-ai.json` → `/news/petition-on-children-and-ai`),
so renaming one breaks links to it. A new field has to be added in three places:
the loader in `src/content/`, `src/admin/config.ts`, and
`scripts/check-content.mjs`.

### Events

Add one at `/admin`. Whether it is upcoming or past is worked out from its date,
in the visitor's browser, so nothing has to be moved by hand afterwards. It
appears in the calendar, on its own page, on the branch's page, and, once it has
photographs, in the gallery. Dates can be a day (`2027-03-14`) or a month
(`2027-03`). To feature an event on the home page timeline, add its id to
`timeline.events` in `src/content/home.ts`.

### News

Link a story to its **related events** and the connection shows on both pages.
The newest story marked as leading heads the news page.

### Impact figures

Only figures marked **Verified** are shown. Countries, projects, and Ethics
Forums are counted from the content itself. Schools and chapters are in the file
without a number, waiting for one the branches agree on.

### Membership inquiries

Korea and the United States have their own Google Forms, so their responses are
in the owner's Google account. Everything else sent from `/join` and `/contact`
arrives in the Web3Forms inbox (theiesociety@gmail.com). Join messages have the
subject `[Join] Country — Pathway — Name`, so a mail filter on `[Join]` collects
them. To give the UK its own form, paste its address into the branch at `/admin`.

### Photographs

Do not add photographs in which young children can be recognized without their
guardians' and the host center's agreement.

### People

Each person is one file in `src/content/data/leadership/`. A record renders only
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
  pages/Home.tsx          Hero, Purpose, Branches (map), Impact, Work, Marquee, Timeline, Latest, Council, HowWeWork, JoinBand
  pages/News.tsx          All stories; Story.tsx is one of them (/news/<id>)
  pages/Events.tsx        Upcoming, calendar, programs, past; Event.tsx is one of them (/events/<id>)
  pages/Join.tsx          What IES is, ways in, and the form for the visitor's country
  pages/Gallery.tsx       All photographs and films, filtered by branch, type, event, year
  pages/Branch.tsx        One template for all three branches (/branches/<id>)
  pages/Profile.tsx       One person (/leadership/<id>)
  pages/Contact.tsx       Contact form (Web3Forms), email, branch links
  pages/LegalPage.tsx     Privacy, Terms, Participant Safety
  components/home/        One file per home-page section, plus PersonCard
  admin/                  Setup of the content editor at /admin
  lib/atlas.ts            Map positions, written by scripts/generate-atlas.mjs with atlas.svg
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

`ContactForm.tsx` and `JoinForm.tsx` in `src/components/sections/` share
`src/lib/useInquiry.ts`, which posts to **Web3Forms**, which emails
the submission to the inbox the access key belongs to. If that fails, the
visitor gets a pre-filled `mailto:` draft. The key in `src/lib/forms.ts` is a
public identifier, not a secret; set `VITE_WEB3FORMS_KEY` to rotate it.

## Deploying

Static build, hosted on Vercel. `vercel.json` rewrites `/admin` to
the content editor and every other path to `/index.html` (client-side routing),
sends the security headers (the editor has its own, looser policy), and redirects
the previous site's routes to the matching home-page section. The redirects are
currently temporary (`permanent: false`); switch them to permanent once the
redesign is approved.

The absolute origin used by the canonical link, Open Graph tags, sitemap, and
robots.txt is resolved at build time by `scripts/site-origin.mjs`
(`SITE_ORIGIN` → `VERCEL_PROJECT_PRODUCTION_URL` → `VERCEL_URL` → fallback).
Set `SITE_ORIGIN` once a custom domain is live.
