/**
 * Regenerates public/sitemap.xml and public/robots.txt from the site's routes.
 *
 * Run with `npm run sitemap` (it also runs automatically before `npm run build`).
 */

import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { resolveOrigin } from './site-origin.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const ORIGIN = resolveOrigin()

/** Static routes, with their relative crawl priority. */
const staticRoutes = [
  ['/', '1.0', 'monthly'],
  ['/gallery', '0.8', 'monthly'],
  ['/branches/korea', '0.8', 'monthly'],
  ['/branches/united-states', '0.8', 'monthly'],
  ['/branches/united-kingdom', '0.8', 'monthly'],
  ['/news', '0.9', 'weekly'],
  ['/events', '0.9', 'weekly'],
  ['/join', '0.9', 'monthly'],
  ['/contact', '0.5', 'yearly'],
  ['/privacy', '0.3', 'yearly'],
  ['/terms', '0.3', 'yearly'],
  ['/participant-safety', '0.3', 'yearly'],
]

/** One route for each published file in a content folder. */
const entries = (folder, shown) => {
  const dir = join(root, 'src/content/data', folder)
  return readdirSync(dir)
    .filter((f) => f.endsWith('.json') && shown(JSON.parse(readFileSync(join(dir, f), 'utf8'))))
    .map((f) => [`/${folder}/${f.slice(0, -5)}`, '0.6', 'yearly'])
}

const urls = [
  ...staticRoutes,
  ...entries('news', (s) => !s.draft),
  ...entries('events', (e) => !e.draft),
  ...entries('leadership', (p) => p.approved),
].map(([path, priority, frequency]) => ({ path, priority, frequency }))

const today = new Date().toISOString().slice(0, 10)

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    ({ path, priority, frequency }) => `  <url>
    <loc>${ORIGIN}${path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${frequency}</changefreq>
    <priority>${priority}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>
`

writeFileSync(join(root, 'public/sitemap.xml'), xml)

/* Generated alongside the sitemap so the two can never disagree about the origin. */
writeFileSync(
  join(root, 'public/robots.txt'),
  `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${ORIGIN}/sitemap.xml\n`,
)

console.log(`sitemap.xml + robots.txt written — ${urls.length} URLs (${ORIGIN})`)
