import { usePrivateQuery, usePrivateQueryContext, useQuery } from '@graphcommerce/graphql'
import type {
  FilterFormProviderProps,
  ProductFiltersQuery,
  ProductListParams,
  ProductListQuery,
} from '@graphcommerce/magento-product'
import {
  hasUserFilterActive,
  prefetchProductList,
  ProductFiltersDocument,
  ProductListWithFiltersDocument,
  toProductListParams,
  useRouterFilterParams,
} from '@graphcommerce/magento-product'
import { StoreConfigDocument } from '@graphcommerce/magento-store'
import { useEventCallback } from '@mui/material'
import {
  productListApplySearchDefaults,
  searchDefaultsToProductListFilters,
  useProductListApplySearchDefaults,
} from '../utils/productListApplySearchDefaults'

/**
 * - Handles shallow routing requests
 * - Handles customer specific product list queries
 * - Creates a prefetch function to preload the product list
 */
export function useProductList<
  T extends ProductListQuery & ProductFiltersQuery & { params?: ProductListParams },
>(props: T) {
  const { params, shallow } = useRouterFilterParams(props)
  const variables = useProductListApplySearchDefaults(params)
  const base = searchDefaultsToProductListFilters(variables)
  const context = usePrivateQueryContext()

  // The filter options of the term without the filters of the visitor. The list query loads them
  // one time, in the same operation as the list.
  const filters = useQuery(ProductFiltersDocument, {
    variables: { ...base, context },
    fetchPolicy: 'cache-only',
    skip: !hasUserFilterActive(params),
  })
  const result = usePrivateQuery(
    ProductListWithFiltersDocument,
    {
      variables: {
        ...variables,
        withFilters: hasUserFilterActive(params) && !filters.data,
        baseFilters: base.filters,
        baseSearch: base.search,
      },
      skip: !shallow,
    },
    props,
  )

  const storeConfig = useQuery(StoreConfigDocument).data

  const handleSubmit: NonNullable<FilterFormProviderProps['handleSubmit']> = useEventCallback(
    async (formValues, next) => {
      if (!storeConfig) return

      const vars = productListApplySearchDefaults(toProductListParams(formValues), storeConfig)
      await prefetchProductList(
        vars,
        searchDefaultsToProductListFilters(vars),
        next,
        result.client,
        true,
      )
    },
  )

  return {
    ...props,
    ...result.data,
    filters: filters.data?.filters ?? result.data.filters,
    params,
    mask: result.mask,
    handleSubmit,
  }
}
