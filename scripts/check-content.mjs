/**
 * Checks every file in src/content/data before a build. A mistake stops the
 * build with a plain explanation, so the live site stays as it was.
 *
 *   npm run content:check
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const data = join(root, 'src/content/data')
const problems = []

const read = (file) => {
  try {
    return JSON.parse(readFileSync(join(data, file), 'utf8'))
  } catch (e) {
    problems.push(`${file}: is not valid JSON (${e.message})`)
    return {}
  }
}
const folder = (name) =>
  Object.fromEntries(
    readdirSync(join(data, name))
      .filter((f) => f.endsWith('.json'))
      .map((f) => [f.slice(0, -5), read(`${name}/${f}`)]),
  )

const BRANCHES = ['korea', 'united-states', 'united-kingdom']
const THEMES = ['forum', 'service', 'engagement']
const CATEGORIES = ['Activity', 'Branch announcement', 'Project update', 'Member achievement', 'Community initiative', 'Milestone']
const GROUPS = ['council-active', 'council-alumni', 'founding', 'executive', 'branch-representative']

const isDate = (v) => {
  const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(v)
  if (!m) return false
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3] ?? 1)]
  const t = new Date(Date.UTC(y, mo - 1, d))
  return t.getUTCMonth() === mo - 1 && t.getUTCDate() === d
}

function checker(where) {
  const say = (text) => problems.push(`${where}: ${text}`)
  return {
    say,
    need: (o, ...keys) => keys.forEach((k) => (typeof o[k] === 'string' && o[k].trim()) || say(`“${k}” is missing`)),
    oneOf: (k, v, list) => list.includes(v) || say(`“${k}” is “${v}”, which is not one of: ${list.join(', ')}`),
    date: (k, v) => v === undefined || v === '' || isDate(v) || say(`“${k}” is “${v}”; write 2026-11-29 or 2026-11`),
    url: (k, v) => !v || /^https:\/\/\S+$/.test(v) || say(`“${k}” must start with https://`),
    photo: (src, alt) => {
      if (!src) return say('a photograph has no file')
      if (!existsSync(join(root, 'src/assets', src))) say(`photograph ${src} does not exist`)
      else if (!/^\/(activities|news|leadership)\/.+\.(jpe?g|png|webp)$/.test(src)) say(`photograph ${src} must be a lowercase .jpg, .png, or .webp file`)
      if (alt !== undefined && !String(alt).trim()) say(`photograph ${src} needs a description`)
    },
  }
}

const events = folder('events')
const news = folder('news')
const people = folder('leadership')
const branches = folder('branches')
const internal = (path) => {
  const [, section, id] = path.split(/[?#]/)[0].split('/')
  const known = { events, news, leadership: people, branches }[section]
  return !known || !id || (id in known && !known[id].draft)
}

for (const [id, e] of Object.entries(events)) {
  const c = checker(`events/${id}`)
  c.need(e, 'title', 'summary')
  c.oneOf('branch', e.branch, BRANCHES)
  c.oneOf('theme', e.theme, THEMES)
  c.date('date', e.date)
  c.date('endDate', e.endDate)
  if ((e.endDate || e.ongoing) && !e.date) c.say('has a last day or is ongoing, but has no date')
  if (e.endDate && e.date && e.endDate < e.date) c.say('ends before it begins')
  c.url('registrationUrl', e.registrationUrl)
  for (const p of e.photos ?? []) c.photo(p.src, p.alt ?? '')
  for (const v of e.videos ?? []) c.need(v, 'youtubeId', 'title')
}

for (const [id, s] of Object.entries(news)) {
  const c = checker(`news/${id}`)
  c.need(s, 'title', 'date', 'summary', 'body')
  c.date('date', s.date)
  c.oneOf('category', s.category, CATEGORIES)
  for (const b of s.branches ?? []) c.oneOf('branches', b, BRANCHES)
  c.url('sourceUrl', s.sourceUrl)
  if (s.cover?.src) c.photo(s.cover.src, s.cover.alt ?? '')
  for (const p of s.photos ?? []) c.photo(p.src, p.alt ?? '')
  for (const e of s.relatedEvents ?? []) if (!events[e]) c.say(`related event “${e}” does not exist`)
  for (const [, to] of (s.body ?? '').matchAll(/\]\((\/[^)\s]*)/g)) if (!internal(to)) c.say(`links to ${to}, which does not exist`)
}

for (const [id, p] of Object.entries(people)) {
  const c = checker(`leadership/${id}`)
  c.need(p, 'name')
  c.oneOf('category', p.category, GROUPS)
  c.oneOf('branch', p.branch, [...BRANCHES, 'foundation'])
  if (typeof p.order !== 'number') c.say('“order” must be a number')
  if (p.photo) c.photo(p.photo)
}

for (const id of BRANCHES) {
  const c = checker(`branches/${id}`)
  if (!branches[id]) {
    c.say('is missing')
    continue
  }
  c.need(branches[id], 'name', 'country', 'established', 'summary', 'intro', 'website', 'websiteLabel')
  c.url('website', branches[id].website)
  c.url('applicationUrl', branches[id].applicationUrl)
}

const impact = read('impact.json')
{
  const c = checker('impact')
  if (!isDate(impact.asOf ?? '')) c.say('“asOf” must be a date such as 2026-12')
  const ids = (impact.metrics ?? []).map((m) => m.id)
  if (new Set(ids).size !== ids.length) c.say('two figures share a short name')
  for (const m of impact.metrics ?? []) {
    c.need(m, 'id', 'label')
    c.oneOf('source', m.source, ['manual', 'branches', 'events', 'forums'])
    if (m.published && m.source === 'manual' && typeof m.value !== 'number') c.say(`“${m.label}” is published but has no number`)
    if (m.link && !internal(m.link)) c.say(`“${m.label}” links to ${m.link}, which does not exist`)
  }
}

for (const v of read('films.json').films ?? []) checker('films').need(v, 'youtubeId', 'title')

if (problems.length) {
  console.error(`\nThe content has ${problems.length} problem${problems.length > 1 ? 's' : ''}:\n\n  - ${problems.join('\n  - ')}\n`)
  process.exit(1)
}
console.log(`content ok — ${Object.keys(events).length} events, ${Object.keys(news).length} stories, ${Object.keys(people).length} people`)
