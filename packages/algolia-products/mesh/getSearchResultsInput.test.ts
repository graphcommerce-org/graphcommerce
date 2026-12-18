import type { MeshContext } from '@graphcommerce/graphql-mesh'
import { getSearchResultsInput } from './getSearchResultsInput'

vi.mock('./getAlgoliaSettings', () => ({
  getAlgoliaSettings: () => Promise.resolve({ attributesForFaceting: ['visibility'] }),
}))
vi.mock('./getStoreConfig', () => ({ getStoreConfig: () => Promise.resolve({}) }))

const visibility = async (search: string | null) =>
  (await getSearchResultsInput({ search, filter: {} }, {} as MeshContext)).facetFilters?.[0]

describe('getSearchResultsInput', () => {
  it('filters a category page on catalog visibility', async () => {
    expect(await visibility(null)).toEqual(['visibility:Catalog, Search', 'visibility:Catalog'])
  })

  it('filters a search on search visibility', async () => {
    expect(await visibility('shirt')).toEqual(['visibility:Catalog, Search', 'visibility:Search'])
  })
})
