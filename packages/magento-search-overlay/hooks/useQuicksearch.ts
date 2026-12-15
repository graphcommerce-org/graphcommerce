import { getPrivateQueryContext, usePrivateQueryContext, useQuery } from '@graphcommerce/graphql'
import type {
  FilterFormProviderProps,
  ProductFiltersQuery,
  ProductListParams,
  ProductListQuery,
} from '@graphcommerce/magento-product'
import { ProductListDocument, toProductListParams } from '@graphcommerce/magento-product'
import {
  categoriesApplySearchDefaults,
  productListApplySearchDefaults,
  useProductListApplySearchDefaults,
} from '@graphcommerce/magento-search'
import { StoreConfigDocument } from '@graphcommerce/magento-store'
import { showPageLoadIndicator } from '@graphcommerce/next-ui'
import { useEventCallback } from '@mui/material'
import { useRef } from 'react'
import { SearchOverlayDocument } from '../graphql/SearchOverlay.gql'

/**
 * - Loads the products and the categories of a term in one operation
 * - Handles customer specific product list queries
 */
export function useQuicksearch<
  T extends ProductListQuery & ProductFiltersQuery & { params?: ProductListParams },
>(props: T) {
  const { params } = props
  const variables = useProductListApplySearchDefaults(params)
  const context = usePrivateQueryContext()
  const result = useQuery(ProductListDocument, {
    variables: { ...variables, quickSearch: true, context },
    skip: !params?.search,
  })
  const data = result.data ?? (params?.search ? result.previousData : undefined)

  const storeConfig = useQuery(StoreConfigDocument).data
  const submits = useRef(0)

  const handleSubmit: NonNullable<FilterFormProviderProps['handleSubmit']> = useEventCallback(
    async (formValues, next) => {
      if (!storeConfig) return

      submits.current += 1
      const submit = submits.current
      const vars = productListApplySearchDefaults(toProductListParams(formValues), storeConfig)
      const categories = categoriesApplySearchDefaults({ search: vars.search }, storeConfig)

      showPageLoadIndicator.set(true)
      await result.client
        .query({
          query: SearchOverlayDocument,
          variables: {
            ...vars,
            context: getPrivateQueryContext(result.client),
            categoryFilters: categories.filters,
            categoryPageSize: categories.pageSize,
          },
        })
        // ProductList and CategorySearch send their own request when the cache has no result.
        .catch(() => undefined)

      // The last submit shows its result.
      if (submit !== submits.current) return

      showPageLoadIndicator.set(false)
      await next(true)
    },
  )

  return {
    ...props,
    ...data,
    params,
    mask: !context || (!!params?.search && !data && !result.error),
    handleSubmit,
  }
}
