import type { MeshContext } from '@graphcommerce/graphql-mesh'
import { getCategoryList } from './algoliaFacetsToAggregations'

vi.mock('./getIndexName', () => ({ getIndexName: () => 'products' }))

describe('getCategoryList', () => {
  it('requests more categories than the Magento default page size of 20', async () => {
    const categories = vi.fn(() => Promise.resolve({ items: [] }))
    const cache = { get: () => undefined, set: () => Promise.resolve() }

    await getCategoryList({ cache, m2: { Query: { categories } } } as unknown as MeshContext)

    expect(categories).toHaveBeenCalledWith(
      expect.objectContaining({ args: { filters: {}, pageSize: 2000 } }),
    )
  })
})
