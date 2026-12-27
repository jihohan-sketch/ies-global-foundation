/**
 * THE CONTENT EDITOR at /admin (Sveltia CMS).
 *
 * It has no server or database of its own. An editor signs in with their GitHub
 * access, and saving commits the change to the repository, which redeploys the
 * site. Only people with write access to the repository can save anything.
 *
 * The fields here mirror the types in src/content/*.ts; scripts/check-content.mjs
 * verifies the files on every build. Change all three together.
 */
import type { CmsConfig, Field } from '@sveltia/cms'

const BRANCHES = [
  { label: 'South Korea', value: 'korea' },
  { label: 'United States', value: 'united-states' },
  { label: 'United Kingdom', value: 'united-kingdom' },
]

const DATE: [string, string] = ['^\\d{4}-(0[1-9]|1[0-2])(-(0[1-9]|[12]\\d|3[01]))?$', 'Write 2026-11-29, or 2026-11 if only the month is known']
const WEB: [string, string] = ['^https://\\S+$', 'Must be a full address starting with https://']

const alt = (required = true): Field => ({
  name: 'alt',
  label: 'What the photograph shows',
  widget: 'string',
  required,
  hint: 'One sentence, for people who cannot see it.',
})

const photos: Field = {
  name: 'photos',
  label: 'Photographs',
  label_singular: 'photograph',
  widget: 'list',
  required: false,
  summary: '{{fields.alt}}',
  hint: 'The first one is the main picture. Do not add photographs in which young children can be recognized unless their guardians and the host center have agreed.',
  fields: [{ name: 'src', label: 'Photograph', widget: 'image' }, alt()],
}

const draft: Field = {
  name: 'draft',
  label: 'Hide from the website',
  widget: 'boolean',
  required: false,
  default: false,
  hint: 'Hidden items do not appear on the site, but the repository is public, so do not keep anything confidential here.',
}

const videos = (name: string): Field => ({
  name,
  label: 'Films',
  label_singular: 'film',
  widget: 'list',
  required: false,
  summary: '{{fields.title}}',
  hint: 'Upload the film to the IES YouTube channel first, then paste its address.',
  fields: [
    { name: 'youtubeId', label: 'YouTube address', widget: 'string' },
    { name: 'title', label: 'Title', widget: 'string' },
    { name: 'date', label: 'Published', widget: 'string', required: false, pattern: DATE },
  ],
})

export const config: CmsConfig = {
  load_config_file: false,
  backend: {
    name: 'github',
    repo: 'jihohan-sketch/ies-global-foundation',
    branch: 'main',
    // Signing in with a personal GitHub token needs no server or stored secret.
    auth_methods: ['token'],
  },
  site_url: typeof location === 'undefined' ? undefined : location.origin,
  logo: { src: '/favicon.png' },
  media_folder: 'src/assets/news',
  public_folder: '/news',
  // Phone photographs arrive large; they are shrunk before they are saved.
  media_libraries: {
    default: {
      config: { transformations: { raster_image: { format: 'webp', quality: 85, width: 2048, height: 2048 } } },
    },
  },
  output: { omit_empty_optional_fields: true, json: { indent_style: 'space', indent_size: 2 } },
  slug: { encoding: 'ascii', clean_accents: true },
  collections: [
    {
      name: 'news',
      label: 'News and stories',
      label_singular: 'story',
      icon: 'newspaper',
      folder: 'src/content/data/news',
      extension: 'json',
      format: 'json',
      create: true,
      slug: '{{title}}',
      identifier_field: 'title',
      summary: '{{title}} ({{date}})',
      sortable_fields: { fields: ['date', 'title'], default: { field: 'date', direction: 'descending' } },
      media_folder: '/src/assets/news/{{slug}}',
      public_folder: '/news/{{slug}}',
      preview_path: 'news/{{slug}}',
      fields: [
        { name: 'title', label: 'Headline', widget: 'string' },
        { name: 'date', label: 'Date', widget: 'string', pattern: DATE, hint: 'For example 2026-11-29, or 2026-11 if only the month is known.' },
        {
          name: 'category',
          label: 'Category',
          widget: 'select',
          options: ['Activity', 'Branch announcement', 'Project update', 'Member achievement', 'Community initiative', 'Milestone'],
        },
        { name: 'branches', label: 'Countries', widget: 'select', multiple: true, required: false, options: BRANCHES, hint: 'Leave empty for news from the Foundation as a whole.' },
        { name: 'summary', label: 'Summary', widget: 'text', hint: 'One or two sentences, shown under the headline and in lists.' },
        {
          name: 'cover',
          label: 'Main photograph',
          widget: 'object',
          required: false,
          fields: [{ name: 'src', label: 'Photograph', widget: 'image', required: false }, alt(false)],
        },
        { name: 'body', label: 'Story', widget: 'markdown' },
        photos,
        {
          name: 'relatedEvents',
          label: 'Related events',
          widget: 'relation',
          collection: 'events',
          value_field: '{{slug}}',
          display_fields: ['title'],
          search_fields: ['title'],
          multiple: true,
          required: false,
          hint: 'Links the story to the calendar and the gallery, in both directions.',
        },
        { name: 'sourceLabel', label: 'First reported by', widget: 'string', required: false },
        { name: 'sourceUrl', label: 'Address of the original report', widget: 'string', required: false, pattern: WEB },
        { name: 'featured', label: 'Lead the news page with this story', widget: 'boolean', required: false, default: false, hint: 'If several are marked, the newest leads.' },
        draft,
      ],
    },
    {
      name: 'events',
      label: 'Events',
      label_singular: 'event',
      icon: 'event',
      folder: 'src/content/data/events',
      extension: 'json',
      format: 'json',
      create: true,
      slug: '{{title}}',
      identifier_field: 'title',
      summary: '{{title}} ({{date}})',
      sortable_fields: { fields: ['date', 'title'], default: { field: 'date', direction: 'descending' } },
      media_folder: '/src/assets/activities/{{slug}}',
      public_folder: '/activities/{{slug}}',
      preview_path: 'events/{{slug}}',
      fields: [
        { name: 'title', label: 'Title', widget: 'string' },
        { name: 'branch', label: 'Country', widget: 'select', options: BRANCHES },
        {
          name: 'theme',
          label: 'Kind',
          widget: 'select',
          options: [
            { label: 'Ethics Forum', value: 'forum' },
            { label: 'Service', value: 'service' },
            { label: 'Public engagement', value: 'engagement' },
          ],
        },
        { name: 'date', label: 'Date', widget: 'string', required: false, pattern: DATE, hint: 'For example 2027-03-14, or 2027-03 if only the month is confirmed. Leave empty only for a past event whose date was not recorded.' },
        { name: 'endDate', label: 'Last day', widget: 'string', required: false, pattern: DATE, hint: 'Only if it lasts more than one day.' },
        { name: 'ongoing', label: 'A standing program that is still running', widget: 'boolean', required: false, default: false },
        { name: 'time', label: 'Time', widget: 'string', required: false, hint: 'As it should read, e.g. 2:00–5:00 pm KST.' },
        { name: 'location', label: 'Place', widget: 'string', required: false },
        { name: 'summary', label: 'Description', widget: 'text' },
        { name: 'details', label: 'More details', widget: 'markdown', required: false },
        { name: 'registrationUrl', label: 'Sign-up address', widget: 'string', required: false, pattern: WEB },
        photos,
        videos('videos'),
        draft,
      ],
    },
    {
      name: 'leadership',
      label: 'Leadership',
      label_singular: 'person',
      icon: 'groups',
      folder: 'src/content/data/leadership',
      extension: 'json',
      format: 'json',
      create: true,
      slug: '{{name}}',
      identifier_field: 'name',
      summary: '{{name}}',
      media_folder: '/src/assets/leadership',
      public_folder: '/leadership',
      preview_path: 'leadership/{{slug}}',
      fields: [
        { name: 'name', label: 'Name', widget: 'string', hint: 'As the person wants it shown.' },
        { name: 'photo', label: 'Portrait', widget: 'image', required: false },
        { name: 'currentRole', label: 'Current role', widget: 'string', required: false, hint: 'e.g. President, IES Korea' },
        {
          name: 'formerRoles',
          label: 'Former roles',
          label_singular: 'role',
          widget: 'list',
          required: false,
          summary: '{{fields.role}}, {{fields.organization}}',
          fields: [
            { name: 'role', label: 'Role', widget: 'string' },
            { name: 'organization', label: 'Organization', widget: 'string' },
            { name: 'years', label: 'Years', widget: 'string', required: false, hint: 'Verified years only, e.g. 2023–2026.' },
          ],
        },
        { name: 'contribution', label: 'What they do now', widget: 'text', required: false, hint: 'One short sentence.' },
        { name: 'branch', label: 'Belongs to', widget: 'select', options: [...BRANCHES, { label: 'Global Foundation', value: 'foundation' }] },
        {
          name: 'category',
          label: 'Shown as',
          widget: 'select',
          options: [
            { label: 'Leadership Council member', value: 'council-active' },
            { label: 'Former Council member', value: 'council-alumni' },
            { label: 'Founding leadership', value: 'founding' },
            { label: 'Executive Leadership Team', value: 'executive' },
            { label: 'Branch leader', value: 'branch-representative' },
          ],
        },
        { name: 'membershipStatus', label: 'Place in that group', widget: 'select', options: ['confirmed', 'pending'], default: 'pending' },
        { name: 'order', label: 'Position in the list', widget: 'number', value_type: 'int', default: 10, hint: 'Lower numbers come first.' },
        { name: 'approved', label: 'This person has agreed to appear on the website', widget: 'boolean', default: false, hint: 'Nothing is shown until this is on.' },
      ],
    },
    {
      name: 'branches',
      label: 'Branches',
      icon: 'public',
      folder: 'src/content/data/branches',
      extension: 'json',
      format: 'json',
      create: false,
      delete: false,
      identifier_field: 'name',
      summary: '{{name}}',
      preview_path: 'branches/{{slug}}',
      fields: [
        { name: 'name', label: 'Name', widget: 'string' },
        { name: 'country', label: 'Country', widget: 'string' },
        { name: 'established', label: 'Established', widget: 'string', pattern: ['^\\d{4}$', 'A year, such as 2026'] },
        { name: 'summary', label: 'In one sentence', widget: 'text' },
        { name: 'intro', label: 'Introduction', widget: 'text', hint: 'A short paragraph, shown on the map and at the top of the branch page.' },
        { name: 'website', label: 'Website', widget: 'string', pattern: WEB },
        { name: 'websiteLabel', label: 'Text of the website button', widget: 'string' },
        { name: 'instagram', label: 'Instagram name', widget: 'string', required: false, hint: 'Without the @.' },
        { name: 'applicationUrl', label: 'Membership form', widget: 'string', required: false, pattern: WEB, hint: 'The address of the branch’s own sign-up form. Leave empty to take applications on the Join page.' },
      ],
    },
  ],
  singletons: [
    {
      name: 'impact',
      label: 'Impact figures',
      icon: 'monitoring',
      file: 'src/content/data/impact.json',
      format: 'json',
      fields: [
        { name: 'asOf', label: 'Figures are correct as of', widget: 'string', pattern: DATE },
        {
          name: 'metrics',
          label: 'Figures',
          label_singular: 'figure',
          widget: 'list',
          summary: '{{fields.label}}',
          hint: 'The first published figure is shown largest. The first four also appear at the top of the home page.',
          fields: [
            { name: 'id', label: 'Short name', widget: 'string', pattern: ['^[a-z-]+$', 'Lowercase letters and hyphens'], hint: 'Do not change “members”; the site looks it up.' },
            { name: 'label', label: 'Label', widget: 'string' },
            { name: 'note', label: 'Explanation', widget: 'string', required: false },
            {
              name: 'source',
              label: 'Where the number comes from',
              widget: 'select',
              options: [
                { label: 'Typed in below', value: 'manual' },
                { label: 'Counts the branches', value: 'branches' },
                { label: 'Counts all events and programs', value: 'events' },
                { label: 'Counts the Ethics Forums', value: 'forums' },
              ],
            },
            { name: 'value', label: 'Number', widget: 'number', value_type: 'int', min: 0, required: false },
            { name: 'prefix', label: 'Before the number', widget: 'string', required: false, hint: 'e.g. ₩' },
            { name: 'suffix', label: 'After the number', widget: 'string', required: false },
            { name: 'link', label: 'Links to', widget: 'string', required: false, pattern: ['^/', 'An address on this site, starting with /'] },
            { name: 'published', label: 'Verified, show on the website', widget: 'boolean', default: false },
          ],
        },
      ],
    },
    {
      name: 'films',
      label: 'Films about IES',
      icon: 'movie',
      file: 'src/content/data/films.json',
      format: 'json',
      fields: [videos('films')],
    },
  ],
}
