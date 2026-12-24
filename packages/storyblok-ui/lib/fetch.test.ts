import { beforeEach, expect, it, vi } from 'vitest'
import { fetchAllStories, fetchStories, fetchStory } from './fetch'

const get = vi.hoisted(() => vi.fn())

vi.mock('@storyblok/react', () => ({ getStoryblokApi: () => ({ get }) }))
vi.mock('@graphcommerce/graphql', () => ({}))
vi.mock('@graphcommerce/next-config/config', () => ({ storyblok: {} }))
vi.mock('@graphcommerce/next-ui', () => ({ storefrontConfig: () => undefined }))
vi.mock('./resolveProducts', () => ({ resolveStoryblokProducts: vi.fn() }))

const story = (name: string, translated: string | null, content: object = {}) => ({
  name,
  lang: 'de',
  translated_slugs: [
    { path: 'about', name: 'About us', lang: 'en', published: true },
    { path: 'ueber-uns', name: translated, lang: 'de', published: true },
  ],
  content,
})

const opts = { preview: true, language: 'de' }

beforeEach(() => get.mockReset())

it('returns the story name of the requested language', async () => {
  get.mockResolvedValue({ data: { story: story('Over ons', 'Über uns') } })

  const result = await fetchStory('about', opts)

  expect(result.data?.story.name).toBe('Über uns')
})

it('returns the name of the requested language for a resolved link', async () => {
  const link = { linktype: 'story', story: story('Contact', 'Kontakt') }
  get.mockResolvedValue({ data: { story: story('Over ons', 'Über uns', { body: [{ link }] }) } })

  const result = await fetchStory('about', opts)

  expect(result.data?.story.content.body?.[0].link).toMatchObject({ story: { name: 'Kontakt' } })
})

it('returns the name of the requested language for each story of a list', async () => {
  get.mockResolvedValue({
    data: { stories: [story('Over ons', 'Über uns'), story('Contact', 'Kontakt')] },
    total: 2,
  })

  const { stories } = await fetchStories(opts)
  const all = await fetchAllStories(opts)

  expect(stories.map((s) => s.name)).toEqual(['Über uns', 'Kontakt'])
  expect(all.map((s) => s.name)).toEqual(['Über uns', 'Kontakt'])
})

it('keeps the story name when the requested language has no translated name', async () => {
  get.mockResolvedValue({ data: { story: story('Over ons', null) } })

  const result = await fetchStory('about', opts)

  expect(result.data?.story.name).toBe('Over ons')
})

it('keeps the story name when the space has no translated slugs', async () => {
  get.mockResolvedValueOnce({ data: { story: { name: 'Over ons', lang: 'de', content: {} } } })
  get.mockResolvedValueOnce({
    data: { story: { name: 'Over ons', lang: 'de', translated_slugs: null, content: {} } },
  })

  const absent = await fetchStory('about', opts)
  const empty = await fetchStory('about', opts)

  expect(absent.data?.story.name).toBe('Over ons')
  expect(empty.data?.story.name).toBe('Over ons')
})
