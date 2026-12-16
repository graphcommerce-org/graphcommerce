import { debounce } from '@graphcommerce/ecommerce-ui'
import type { ApolloClient } from '@graphcommerce/graphql'
import {
  getPrivateQueryContext,
  usePrivateQuery,
  usePrivateQueryContext,
  useQuery,
} from '@graphcommerce/graphql'
import { StoreConfigDocument } from '@graphcommerce/magento-store'
import { showPageLoadIndicator } from '@graphcommerce/next-ui'
import { useEventCallback } from '@mui/material'
import type {
  FilterFormProviderProps,
  ProductFiltersQuery,
  ProductFiltersQueryVariables,
} from '../components'
import { hasUserFilterActive, ProductFiltersDocument } from '../components'
import type {
  ProductListQuery,
  ProductListQueryVariables,
} from '../components/ProductList/ProductList.gql'
import { ProductListWithFiltersDocument } from '../components/ProductList/ProductListWithFilters.gql'
import type { CategoryDefaultFragment } from '../components/ProductListItems/CategoryDefault.gql'
import { useRouterFilterParams } from '../components/ProductListItems/filteredProductList'
import type { ProductListParams } from '../components/ProductListItems/filterTypes'
import { toProductListParams } from '../components/ProductListItems/filterTypes'
import {
  categoryDefaultsToProductListFilters,
  productListApplyCategoryDefaults,
  useProductListApplyCategoryDefaults,
} from '../components/ProductListItems/productListApplyCategoryDefaults'

const productListQueries: Array<Promise<unknown>> = []

type Next = Parameters<NonNullable<FilterFormProviderProps['handleSubmit']>>[1]

export const prefetchProductList = debounce(
  async (
    variables: ProductListQueryVariables,
    filtersVariables: ProductFiltersQueryVariables,
    next: Next,
    client: ApolloClient,
    shallow: boolean,
  ) => {
    if (!shallow) return next(shallow)

    showPageLoadIndicator.set(true)

    const context = getPrivateQueryContext(client)
    const productList = client.query({
      query: ProductListWithFiltersDocument,
      variables: {
        ...variables,
        context,
        // The cache holds the filter options of a list after its first filter.
        withFilters:
          hasUserFilterActive(variables) &&
          !client.readQuery({
            query: ProductFiltersDocument,
            variables: { ...filtersVariables, context },
          }),
        baseFilters: filtersVariables.filters,
        baseSearch: filtersVariables.search,
      },
    })

    // Push the query to the queue array.
    productListQueries.push(productList)

    // Since we're waiting here the form will be submitting for longer.
    await productList

    const includes = productListQueries.includes(productList)

    // Remove all requests that are before the current request
    const index = productListQueries.indexOf(productList)
    if (index > -1) {
      // eslint-disable-next-line @typescript-eslint/no-floating-promises
      productListQueries.splice(0, index + 1)
    }

    if (productListQueries.length === 0) showPageLoadIndicator.set(false)

    if (includes) {
      // todo: When navigating a category, it should now be a shallow route

      // If the resolved request  is still in the array, it may be rendered (URL may be updated)
      await next(shallow)
    }

    return undefined
  },
  200,
  // the maxWait is now set to a somewhat shorter time than the average query time.
  { leading: true, maxWait: 700, trailing: true },
)

/**
 * - Handles shallow routing requests
 * - Handles customer specific product list queries
 */
export function useProductList<
  T extends ProductListQuery &
    ProductFiltersQuery & {
      params?: ProductListParams
      category?: CategoryDefaultFragment | null | undefined
    },
>(props: T) {
  const { category } = props
  const { params, shallow } = useRouterFilterParams(props)
  const variables = useProductListApplyCategoryDefaults(params, category)

  const base = categoryDefaultsToProductListFilters(variables)
  const context = usePrivateQueryContext()

  // The filter options of the list without the filters of the visitor. The list query loads them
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

      const vars = await productListApplyCategoryDefaults(
        toProductListParams(formValues),
        storeConfig,
        category,
      )

      const shallowNow = hasUserFilterActive(params) === hasUserFilterActive(vars)

      await prefetchProductList(
        vars,
        categoryDefaultsToProductListFilters(vars),
        next,
        result.client,
        shallowNow,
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
