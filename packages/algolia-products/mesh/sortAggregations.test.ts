import type { Aggregation, Algoliavalue_entry } from '@graphcommerce/graphql-mesh'
import { sortAggregations } from './sortAggregations'

const color: Aggregation = {
  attribute_code: 'color',
  label: 'Color',
  options: [
    { label: 'Red', value: 'Red', count: 5 },
    { label: 'Blue', value: 'Blue', count: 9 },
    { label: 'Green', value: 'Green', count: 2 },
    { label: 'Black', value: 'Black', count: 7 },
  ],
}

const price: Aggregation = {
  attribute_code: 'price',
  label: 'Price',
  options: [{ label: '10-90', value: '10_90', count: 23 }],
}

const category: Aggregation = {
  attribute_code: 'category_uid',
  label: 'Category',
  options: [{ label: 'Men', value: 'Mw==', count: 12 }],
}

const labels = (aggregations: Aggregation[], value: Algoliavalue_entry) =>
  sortAggregations(aggregations, {
    facetOrdering: { values: { additionalProperties: [value] } },
  }).map((aggregation) => aggregation.options?.map((option) => option?.label))

describe('sortAggregations', () => {
  it('puts the values of order first', () => {
    expect(labels([color], { key: 'color', value: { order: ['Green', 'Black'] } })).toEqual([
      ['Green', 'Black', 'Red', 'Blue'],
    ])
  })

  it('removes the values of hide', () => {
    expect(labels([color], { key: 'color', value: { hide: ['Blue', 'Black'] } })).toEqual([
      ['Red', 'Green'],
    ])
  })

  it('sorts the remaining values by label', () => {
    expect(
      labels([color], { key: 'color', value: { order: ['Red'], sortRemainingBy: 'alpha' } }),
    ).toEqual([['Red', 'Black', 'Blue', 'Green']])
  })

  it('sorts the remaining values by count', () => {
    expect(
      labels([color], { key: 'color', value: { order: ['Green'], sortRemainingBy: 'count' } }),
    ).toEqual([['Green', 'Blue', 'Black', 'Red']])
  })

  it('removes the remaining values', () => {
    expect(
      labels([color], {
        key: 'color',
        value: { order: ['Green', 'Red'], sortRemainingBy: 'hidden' },
      }),
    ).toEqual([['Green', 'Red']])
  })

  it('sorts all values when order is empty', () => {
    expect(labels([color], { key: 'color', value: { sortRemainingBy: 'alpha' } })).toEqual([
      ['Black', 'Blue', 'Green', 'Red'],
    ])
  })

  it('keeps the options of price and category_uid', () => {
    expect(labels([price], { key: 'price', value: { sortRemainingBy: 'hidden' } })).toEqual([
      ['10-90'],
    ])
    expect(
      labels([category], { key: 'category_uid', value: { sortRemainingBy: 'hidden' } }),
    ).toEqual([['Men']])
  })

  it('keeps the order of the facets', () => {
    const size: Aggregation = { attribute_code: 'size', label: 'Size', options: [] }

    expect(
      sortAggregations([color, size], {
        facetOrdering: { facets: { order: ['size', 'color'] } },
      }).map((aggregation) => aggregation.attribute_code),
    ).toEqual(['size', 'color'])
  })

  it('finds the price and the category facet by their Algolia names', () => {
    expect(
      sortAggregations([category, color, price], {
        facetOrdering: { facets: { order: ['price.USD.default', 'color', 'categoryIds'] } },
      }).map((aggregation) => aggregation.attribute_code),
    ).toEqual(['price', 'color', 'category_uid'])
  })
})
