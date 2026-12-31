#!/usr/bin/env node
import { execSync } from 'node:child_process'
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout } from 'node:timers/promises'
import { loadConfig } from '@graphcommerce/next-config/loadConfig'

const DEFAULT_SOURCE_SPACE = '291439709879423'
const REGION_HOSTS = {
  eu: 'mapi.storyblok.com',
  us: 'api-us.storyblok.com',
  ca: 'api-ca.storyblok.com',
  ap: 'api-ap.storyblok.com',
  cn: 'app.storyblokchina.cn',
}

const config = loadConfig(process.cwd())
const TARGET_SPACE = config.storyblok.spaceId
const SOURCE_SPACE = config.storyblok.sourceSpaceId ?? DEFAULT_SOURCE_SPACE

if (TARGET_SPACE === SOURCE_SPACE) {
  console.error(
    `Error: storyblok.spaceId equals the source space (${SOURCE_SPACE}). ` +
      'Bootstrap is meant for seeding a new, empty space.',
  )
  process.exit(1)
}

const credsPath = join(homedir(), '.storyblok', 'credentials.json')
let creds
try {
  creds = Object.values(JSON.parse(readFileSync(credsPath, 'utf8')))[0]
} catch {
  console.error(`Could not read ${credsPath}. Run 'storyblok login' first.`)
  process.exit(1)
}
const mapi = (path) =>
  fetch(
    `https://${REGION_HOSTS[creds?.region] ?? REGION_HOSTS.eu}/v1/spaces/${TARGET_SPACE}/${path}`,
    {
      headers: { Authorization: creds?.password },
    },
  )

// The pushes upsert by slug and name. A run on a space with content overwrites
// manual edits and can create duplicate assets.
const existing = await mapi('stories?per_page=2')
if (!existing.ok) {
  console.error(`Failed to check target space: ${existing.status} ${await existing.text()}`)
  process.exit(1)
}
const { stories: existingStories = [] } = await existing.json()
// A new space holds one generated story with the slug "home".
if (existingStories.length > 1 || existingStories.some((story) => story.slug !== 'home')) {
  console.error(
    `Target space ${TARGET_SPACE} already contains content (${existingStories.length}+ stories). ` +
      'Bootstrap refuses to overwrite existing data. If you really want to reseed, ' +
      'run the storyblok CLI commands manually.',
  )
  process.exit(1)
}

// The CLI reads its input from one base directory and writes its manifests and
// reports there. The base directory of this run is a temporary copy of `.storyblok`.
const local = join(process.cwd(), '.storyblok')
const staged = mkdtempSync(join(tmpdir(), 'storyblok-bootstrap-'))
process.on('exit', () => rmSync(staged, { recursive: true, force: true }))

const run = (command) => {
  const cmd = `storyblok ${command} --space ${TARGET_SPACE} --from ${SOURCE_SPACE} --path ${staged}`
  console.log(`\n$ ${cmd}`)
  execSync(cmd, { stdio: 'inherit' })
  // The CLI exits with code 0 when a part of a push fails. Its report holds the result.
  const reports = join(staged, 'reports', TARGET_SPACE)
  if (
    existsSync(reports) &&
    readdirSync(reports).some(
      (file) => JSON.parse(readFileSync(join(reports, file), 'utf8')).status !== 'SUCCESS',
    )
  ) {
    console.error(`\nError: 'storyblok ${command}' failed. The output of the CLI shows the cause.`)
    process.exit(1)
  }
}

console.log(`Bootstrapping Storyblok space ${TARGET_SPACE} from source space ${SOURCE_SPACE}.`)

// The CLI reads the components from a directory with the name of the source space.
mkdirSync(join(staged, 'components', SOURCE_SPACE), { recursive: true })
readdirSync(join(local, 'components'))
  .filter((file) => file.endsWith('.json'))
  .forEach((file) =>
    cpSync(join(local, 'components', file), join(staged, 'components', SOURCE_SPACE, file)),
  )
run('components push --separate-files')

cpSync(join(local, 'assets', SOURCE_SPACE), join(staged, 'assets', SOURCE_SPACE), {
  recursive: true,
  // A manifest in the repository holds the IDs of a different target space.
  filter: (source) => !source.endsWith('manifest.jsonl'),
})
run('assets push')

const assets = new Map(
  readFileSync(join(staged, 'assets', SOURCE_SPACE, 'manifest.jsonl'), 'utf8')
    .trim()
    .split('\n')
    .map((line) => JSON.parse(line))
    .map((entry) => [
      entry.old_id,
      { id: entry.new_id, src: entry.new_filename.replace('s3.amazonaws.com/', '') },
    ]),
)
mkdirSync(join(staged, 'stories', SOURCE_SPACE), { recursive: true })
const stories = readdirSync(join(local, 'stories', SOURCE_SPACE))
  .filter((file) => file.endsWith('.json'))
  .map((file) => {
    // The CLI sets the new asset in an asset field. It skips an image in a rich text.
    const story = JSON.parse(
      readFileSync(join(local, 'stories', SOURCE_SPACE, file), 'utf8'),
      (key, value) => {
        const asset = value?.type === 'image' && assets.get(value.attrs?.id)
        return asset ? { ...value, attrs: { ...value.attrs, ...asset } } : value
      },
    )
    // The CLI saves the content and the publish in one request. Storyblok refuses
    // the complete request when it refuses the publish, so each story goes in as a draft.
    writeFileSync(
      join(staged, 'stories', SOURCE_SPACE, file),
      JSON.stringify({ ...story, published: false }),
    )
    return story
  })
run('stories push')

const published = stories
  .filter((story) => story.published && !story.unpublished_changes && !story.is_folder)
  .map((story) => story.full_slug)
// A space in development mode allows a few publishes per day. The stories that
// each page of the storefront reads go first.
const rank = (story) =>
  story.full_slug.startsWith('global/') ? 0 : story.full_slug === 'home' ? 1 : 2
const drafts = (await (await mapi('stories?per_page=100')).json()).stories
  .filter((story) => published.includes(story.full_slug))
  .sort((a, b) => rank(a) - rank(b) || a.full_slug.localeCompare(b.full_slug))

while (drafts.length > 0) {
  const publish = await mapi(`stories/${drafts[0].id}/publish`)
  if (publish.ok) console.log(`Published '${drafts.shift().full_slug}'`)
  // The Management API allows 6 requests per second.
  else if (publish.status === 429) await setTimeout(1000)
  else {
    console.warn(
      `\nStoryblok refused to publish '${drafts[0].full_slug}': ${publish.status} ${await publish.text()}\n` +
        `${drafts.length} stories have their content and are drafts:\n` +
        `${drafts.map((story) => `  ${story.full_slug}`).join('\n')}\n` +
        "'yarn dev' shows drafts. A production build shows published stories only: " +
        'publish the drafts in Storyblok.',
    )
    break
  }
}

console.log('\nBootstrap complete.')
