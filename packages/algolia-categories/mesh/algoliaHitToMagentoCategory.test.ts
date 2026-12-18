import type { Algoliahit } from '@graphcommerce/graphql-mesh'
import { algoliaHitToMagentoCategory } from './algoliaHitToMagentoCategory'

const urlPath = (url: string, base_link_url: string, category_url_suffix: string | null) =>
  algoliaHitToMagentoCategory(
    { objectID: '1', additionalProperties: { url, path: 'Women / Tops' } } as Algoliahit,
    { base_link_url, category_url_suffix },
  )?.url_path

describe('algoliaHitToMagentoCategory', () => {
  it('uses the full path of a nested category', () => {
    expect(urlPath('https://example.com/women/tops', 'https://example.com/', null)).toBe(
      'women/tops',
    )
  })

  it('removes the category URL suffix', () => {
    expect(urlPath('https://example.com/women/tops.html', 'https://example.com/', '.html')).toBe(
      'women/tops',
    )
  })

  it('removes the path of the base link URL', () => {
    expect(
      urlPath('https://example.com/en-us/women/tops', 'https://example.com/en-us/', null),
    ).toBe('women/tops')
  })
})
