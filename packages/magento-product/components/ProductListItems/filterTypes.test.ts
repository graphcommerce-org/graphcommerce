import { toProductListParams } from './filterTypes'

it('leaves a filter without a value out of the product list params', () => {
  const params = toProductListParams({
    url: 'search/shirt',
    search: 'shirt',
    currentPage: 1,
    sort: null,
    dir: null,
    filters: { colors: { in: [] }, size: { in: ['M'] }, price: { from: '', to: '' } },
  })

  expect(params.filters).toEqual({ size: { in: ['M'] } })
})
