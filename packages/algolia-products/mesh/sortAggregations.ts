import type { Aggregation, AlgoliasearchResponse } from '@graphcommerce/graphql-mesh'

/** Sort the aggregations and their options based on the ordering given by Algolia. */
export function sortAggregations(
  aggregations: Aggregation[],
  renderingContent: AlgoliasearchResponse['renderingContent'],
) {
  // @see algoliaFacetsToAggregations for the attribute codes of the Algolia facets.
  const order = renderingContent?.facetOrdering?.facets?.order?.map((facet) => {
    if (facet === 'categoryIds') return 'category_uid'
    if (facet?.startsWith('price.')) return 'price'
    return facet
  })
  const values = renderingContent?.facetOrdering?.values?.additionalProperties

  const sorted = order
    ? aggregations
        .sort(
          (a, b) =>
            (order.indexOf(a.attribute_code) ?? Infinity) -
            (order.indexOf(b.attribute_code) ?? Infinity),
        )
        .filter((value) =>
          order.find((sortedAttributeCode) => value.attribute_code === sortedAttributeCode),
        )
    : aggregations

  return sorted.map((aggregation) => {
    const ordering = values?.find((entry) => entry?.key === aggregation.attribute_code)?.value

    // The option labels of price and category_uid differ from the facet values of Algolia.
    if (!ordering || ['price', 'category_uid'].includes(aggregation.attribute_code))
      return aggregation

    const position = (option: NonNullable<Aggregation['options']>[number]) =>
      ordering.order?.indexOf(option?.label ?? '') ?? -1

    const options = (aggregation.options ?? []).filter(
      (option) => !ordering.hide?.includes(option?.label ?? ''),
    )
    const pinned = options
      .filter((option) => position(option) >= 0)
      .sort((a, b) => position(a) - position(b))
    const remaining = options.filter((option) => position(option) < 0)

    if (ordering.sortRemainingBy === 'hidden') return { ...aggregation, options: pinned }
    if (ordering.sortRemainingBy === 'alpha')
      remaining.sort((a, b) => (a?.label ?? '').localeCompare(b?.label ?? ''))
    if (ordering.sortRemainingBy === 'count')
      remaining.sort((a, b) => (b?.count ?? 0) - (a?.count ?? 0))

    return { ...aggregation, options: [...pinned, ...remaining] }
  })
}
