// @vitest-environment happy-dom
import {
  ApolloClient,
  ApolloLink,
  ApolloProvider,
  InMemoryCache,
  Observable,
} from '@graphcommerce/graphql'
import type { PrivateContext } from '@graphcommerce/graphql-mesh'
import type { ProductListParams } from '@graphcommerce/magento-product'
import {
  toFilterParams,
  useProductList as useCategoryProductList,
} from '@graphcommerce/magento-product'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { FieldNode, SelectionSetNode } from 'graphql'
import { getOperationAST } from 'graphql'
import { useProductList as useSearchProductList } from './useProductList'

const privateContext = vi.hoisted(() => ({ current: null as PrivateContext | null }))
vi.mock('../../graphql/hooks/usePrivateQueryContext', () => ({
  usePrivateQueryContext: () => privateContext.current,
  getPrivateQueryContext: () => privateContext.current,
}))

const router = vi.hoisted(() => ({ asPath: '' }))
vi.mock('next/router', async (original) => ({
  ...(await original<object>()),
  useRouter: () => router,
}))

const fieldsOf = (selectionSet: SelectionSetNode): FieldNode[] =>
  selectionSet.selections.flatMap((selection) => {
    if (selection.kind === 'Field') return [selection]
    return selection.kind === 'InlineFragment' ? fieldsOf(selection.selectionSet) : []
  })

const lists = {
  category: {
    useProductList: useCategoryProductList,
    path: '/men',
    params: {
      url: 'men',
      filters: { category_uid: { in: ['MTI='] } },
      sort: {},
      search: null,
    },
  },
  search: {
    useProductList: useSearchProductList,
    path: '/search/shirt',
    params: { url: 'search/shirt', filters: {}, sort: {}, search: 'shirt' },
  },
} satisfies Record<string, { path: string; params: ProductListParams; useProductList: unknown }>

/** Renders the list of the server for the given colors, and records each operation of the browser. */
function renderList(list: keyof typeof lists, colors?: string) {
  const { useProductList, path } = lists[list]
  const operations: string[] = []

  const client = new ApolloClient({
    cache: new InMemoryCache(),
    link: new ApolloLink(
      (operation) =>
        new Observable((observer) => {
          setTimeout(() => {
            const ast = getOperationAST(operation.query)!
            const rootFields = fieldsOf(ast.selectionSet).filter((root) => {
              const included = root.directives?.find((d) => d.name.value === 'include')
                ?.arguments?.[0].value
              if (included?.kind !== 'Variable') return true

              const fallback = ast.variableDefinitions?.find(
                (definition) => definition.variable.name.value === included.name.value,
              )?.defaultValue
              return (
                operation.variables[included.name.value] ??
                (fallback?.kind === 'BooleanValue' && fallback.value)
              )
            })
            operations.push(
              operation.operationName === 'StoreConfig'
                ? 'StoreConfig'
                : rootFields.map((root) => (root.alias ?? root.name).value).join('+'),
            )

            // A result with each field of the operation, so that the cache holds a complete result.
            observer.next({
              data: Object.fromEntries(
                rootFields.map((root) => [
                  (root.alias ?? root.name).value,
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

  const paramsFor = (color?: string): ProductListParams => ({
    ...lists[list].params,
    filters: { ...lists[list].params.filters, ...(color && { colors: { in: [color] } }) },
  })
  const pathFor = (color?: string) => (color ? `${path}/q/colors/${color}` : path)

  router.asPath = pathFor(colors)
  const serverProps = {
    params: paramsFor(colors),
    filterTypes: { colors: 'SELECT' },
    products: { __typename: 'Server' },
    ...(colors && { filters: { __typename: 'Server' } }),
  } as unknown as Parameters<typeof useProductList>[0]

  const renders: string[] = []
  const hook = renderHook(
    () => {
      const productList = useProductList(serverProps)
      renders.push(`${productList.products?.__typename}${productList.mask ? ' masked' : ''}`)
      return productList
    },
    {
      wrapper: ({ children }) => <ApolloProvider client={client}>{children}</ApolloProvider>,
    },
  )

  return {
    hook,
    operations,
    renders,
    /** Submits the filter form with the given colors, and follows the route change. */
    filter: async (...selected: string[]) => {
      const formValues = toFilterParams(paramsFor(selected[0]))
      await act(() =>
        hook.result.current.handleSubmit(
          // The form keeps a filter of which the visitor deselects each value.
          { ...formValues, filters: { ...formValues.filters, colors: { in: selected } } },
          async () => {
            router.asPath = pathFor(selected[0])
            hook.rerender()
          },
        ),
      )
      // The submit of the form is debounced.
      await waitFor(() => expect(router.asPath).toBe(pathFor(selected[0])))
      await act(() => new Promise((resolve) => setTimeout(resolve, 10)))
    },
  }
}

describe.each(['category', 'search'] as const)('useProductList of a %s', (list) => {
  beforeEach(() => {
    privateContext.current = null
  })

  it('uses the list of the server for a visitor without a private context', async () => {
    const { hook, operations } = renderList(list, 'Black')

    await waitFor(() => expect(operations).toContain('StoreConfig'))
    await act(() => new Promise((resolve) => setTimeout(resolve, 10)))

    expect(operations).toEqual(['StoreConfig'])
    expect(hook.result.current.products).toEqual({ __typename: 'Server' })
    expect(hook.result.current.filters).toEqual({ __typename: 'Server' })
  })

  it('loads a list without a filter in one operation for a private context', async () => {
    privateContext.current = { loggedIn: true }
    const { hook, operations } = renderList(list)

    await waitFor(() => expect(operations).toContain('products'))
    await act(() => new Promise((resolve) => setTimeout(resolve, 10)))

    expect(operations.toSorted()).toEqual(['StoreConfig', 'products'])
    expect(hook.result.current.products).toMatchObject({ __typename: 'Mock' })
  })

  it('loads a filtered list and its filter options in one operation for a private context', async () => {
    privateContext.current = { loggedIn: true }
    const { hook, operations, renders } = renderList(list, 'Black')

    await waitFor(() => expect(operations).toContain('products+filters'))
    await act(() => new Promise((resolve) => setTimeout(resolve, 10)))

    expect(operations.toSorted()).toEqual(['StoreConfig', 'products+filters'])
    expect(new Set(renders.slice(renders.indexOf('Mock')))).toEqual(new Set(['Mock']))
    expect(hook.result.current.products).toMatchObject({ __typename: 'Mock' })
    expect(hook.result.current.filters).toMatchObject({ __typename: 'Mock' })
  })

  it('loads the first filter of a list in one operation, and no list a second time', async () => {
    privateContext.current = { loggedIn: true }
    const { hook, operations, filter } = renderList(list)
    await waitFor(() => expect(operations).toContain('products'))
    await act(() => new Promise((resolve) => setTimeout(resolve, 10)))
    operations.length = 0

    await filter('Blue')
    expect(hook.result.current.filters).toMatchObject({ __typename: 'Mock' })
    await filter()
    await filter('Blue')

    expect(operations).toEqual(['products+filters'])
  })

  it.each([null, { loggedIn: true }])(
    'loads the filter options one time for the filters of one list, context %o',
    async (context) => {
      privateContext.current = context
      const { hook, operations, filter } = renderList(list, 'Black')
      await waitFor(() => expect(operations).toContain('StoreConfig'))
      await act(() => new Promise((resolve) => setTimeout(resolve, 10)))
      operations.length = 0

      await filter('Blue')
      await filter('Red')

      expect(operations).toEqual(
        context ? ['products', 'products'] : ['products+filters', 'products'],
      )
      expect(hook.result.current.products).toMatchObject({ __typename: 'Mock' })
      expect(hook.result.current.filters).toMatchObject({ __typename: 'Mock' })
    },
  )
})
