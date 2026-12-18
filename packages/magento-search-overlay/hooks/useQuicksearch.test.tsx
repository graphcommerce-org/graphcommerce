// @vitest-environment happy-dom
import {
  ApolloClient,
  ApolloLink,
  ApolloProvider,
  InMemoryCache,
  Observable,
} from '@graphcommerce/graphql'
import type { PrivateContext } from '@graphcommerce/graphql-mesh'
import type { ProductFilterParams, ProductListParams } from '@graphcommerce/magento-product'
import { useCategorySearch } from '@graphcommerce/magento-search'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { FieldNode, SelectionSetNode } from 'graphql'
import { getOperationAST } from 'graphql'
import { useState } from 'react'
import { useQuicksearch } from './useQuicksearch'

const privateContext = vi.hoisted(() => ({ current: null as PrivateContext | null }))
vi.mock('../../graphql/hooks/usePrivateQueryContext', () => ({
  usePrivateQueryContext: () => privateContext.current,
  getPrivateQueryContext: () => privateContext.current,
}))

const fieldsOf = (selectionSet: SelectionSetNode): FieldNode[] =>
  selectionSet.selections.flatMap((selection) => {
    if (selection.kind === 'Field') return [selection]
    return selection.kind === 'InlineFragment' ? fieldsOf(selection.selectionSet) : []
  })

function renderOverlay(failing: string[] = []) {
  const operations: string[] = []

  const client = new ApolloClient({
    cache: new InMemoryCache(),
    link: new ApolloLink(
      (operation) =>
        new Observable((observer) => {
          setTimeout(() => {
            operations.push(`${operation.operationName} ${operation.variables.search ?? ''}`.trim())

            if (failing.includes(operation.operationName ?? '')) {
              observer.error(new Error('Service unavailable'))
              return
            }

            // A result with each field of the operation, so that the cache holds a complete result.
            const rootFields = fieldsOf(getOperationAST(operation.query)!.selectionSet)
            observer.next({
              data: Object.fromEntries(
                rootFields.map((root) => [
                  root.name.value,
                  root.selectionSet
                    ? {
                        ...Object.fromEntries(
                          fieldsOf(root.selectionSet).map((field) => [field.name.value, null]),
                        ),
                        __typename: 'Mock',
                      }
                    : null,
                ]),
              ),
            })
            observer.complete()
          })
        }),
    ),
  })

  const { result } = renderHook(
    () => {
      const [params, setParams] = useState<ProductListParams>({
        filters: {},
        sort: {},
        url: 'search',
        pageSize: 8,
        currentPage: 1,
        search: '',
      })
      const quicksearch = useQuicksearch({ params })
      useCategorySearch({ search: params.search })

      return {
        products: quicksearch.products,
        search: (search: string) =>
          quicksearch.handleSubmit(
            {
              url: 'search',
              filters: {},
              pageSize: 8,
              currentPage: 1,
              search,
            } as ProductFilterParams,
            async () => setParams({ ...params, search }),
          ),
      }
    },
    { wrapper: ({ children }) => <ApolloProvider client={client}>{children}</ApolloProvider> },
  )

  return { result, operations }
}

describe('useQuicksearch', () => {
  beforeEach(() => {
    privateContext.current = null
  })

  it('sends no search when the overlay opens for a visitor with a private context', async () => {
    privateContext.current = { loggedIn: true }
    const { operations } = renderOverlay()

    await waitFor(() => expect(operations).toContain('StoreConfig'))
    await act(() => new Promise((resolve) => setTimeout(resolve, 10)))

    expect(operations).toEqual(['StoreConfig'])
  })

  it.each([null, { loggedIn: true }])(
    'loads the products and the categories of a term in one operation, context %o',
    async (context) => {
      privateContext.current = context
      const { result, operations } = renderOverlay()
      await waitFor(() => expect(operations).toContain('StoreConfig'))

      await act(() => result.current.search('shirt'))
      await act(() => new Promise((resolve) => setTimeout(resolve, 10)))

      expect(operations).toEqual(['StoreConfig', 'SearchOverlay shirt'])
      expect(result.current.products).toBeTruthy()
    },
  )

  it('loads the products and the categories apart when the operation fails', async () => {
    const { result, operations } = renderOverlay(['SearchOverlay'])
    await waitFor(() => expect(operations).toContain('StoreConfig'))

    await act(() => result.current.search('shirt'))

    await waitFor(() =>
      expect(operations).toEqual([
        'StoreConfig',
        'SearchOverlay shirt',
        'ProductList shirt',
        'CategorySearch',
      ]),
    )
    expect(result.current.products).toBeTruthy()
  })
})
