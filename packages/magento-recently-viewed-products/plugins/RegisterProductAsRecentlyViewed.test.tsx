// @vitest-environment happy-dom
import type { ProductPageMetaProps } from '@graphcommerce/magento-product'
import { ApolloClient, ApolloLink, InMemoryCache } from '@apollo/client'
import { LocalState } from '@apollo/client/local-state'
import { ApolloProvider } from '@apollo/client/react'
import { cleanup, render, waitFor } from '@testing-library/react'
import { useEffect } from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { RecentlyViewedProductsDocument } from '../graphql/RecentlyViewedProducts.gql'
import { recentlyViewedProductsTypePolicies } from '../typePolicies'
import { ProductPageMeta } from './RegisterProductAsRecentlyViewed'

const mocks = vi.hoisted(() => ({
  variant: undefined as undefined | { sku: string; url_key: string; url_rewrites: unknown[] },
  listeners: new Set<() => void>(),
}))

const events = vi.hoisted(() => ({
  on: (_event: string, listener: () => void) => mocks.listeners.add(listener),
  off: (_event: string, listener: () => void) => mocks.listeners.delete(listener),
}))

vi.mock('next/router', () => ({ useRouter: () => ({ events }) }))
vi.mock('@graphcommerce/graphql', async () => ({
  useApolloClient: (await import('@apollo/client/react')).useApolloClient,
}))
vi.mock('@graphcommerce/magento-product-configurable/hooks', () => ({
  useConfigurableSelectedVariant: () => mocks.variant,
}))
vi.mock('@graphcommerce/next-config/config', () => ({
  configurableVariantForSimple: true,
  recentlyViewedProducts: { enabled: true, maxCount: 3 },
}))

const createClient = () =>
  new ApolloClient({
    cache: new InMemoryCache({ typePolicies: recentlyViewedProductsTypePolicies }),
    link: ApolloLink.empty(),
    localState: new LocalState(),
    defaultOptions: { preview: {} },
  })

const list = (...skus: string[]) => ({
  recentlyViewedProducts: {
    __typename: 'RecentlyViewedProducts' as const,
    items: skus.map((sku) => ({
      __typename: 'RecentlyViewedProduct' as const,
      sku,
      parentSku: sku,
    })),
  },
})

let client: ApolloClient

const viewedSkus = () =>
  client
    .readQuery({ query: RecentlyViewedProductsDocument })
    ?.recentlyViewedProducts?.items.map((item) => item.sku)

const page = (sku: string) => {
  const props = { product: { __typename: 'SimpleProduct', sku } } as unknown as ProductPageMetaProps
  return (
    <ApolloProvider client={client}>
      <ProductPageMeta {...props} Prev={() => null} />
    </ApolloProvider>
  )
}

const leavePage = () => mocks.listeners.forEach((listener) => listener())

beforeEach(() => {
  client = createClient()
  mocks.variant = undefined
})
afterEach(cleanup)

it('registers the product when the page opens', async () => {
  render(page('A'))
  await waitFor(() => expect(viewedSkus()).toEqual(['A']))
})

it('registers the next product when the same page component shows another product', async () => {
  const { rerender } = render(page('A'))
  await waitFor(() => expect(viewedSkus()).toEqual(['A']))
  rerender(page('B'))
  await waitFor(() => expect(viewedSkus()).toEqual(['B', 'A']))
})

it('moves the oldest product to the front when it is viewed again', async () => {
  client.writeQuery({ query: RecentlyViewedProductsDocument, data: list('B', 'A') })
  render(page('A'))
  leavePage()
  await waitFor(() => expect(viewedSkus()).toEqual(['A', 'B']))
})

it('keeps the stored products when the cache is restored after the page is mounted', async () => {
  const stored = createClient().cache
  stored.writeQuery({ query: RecentlyViewedProductsDocument, data: list('B', 'C') })

  // Effects of a parent run after the effects of the page, like the effect of the GraphQLProvider
  function Restore({ children }: { children: React.ReactNode }) {
    useEffect(() => {
      client.cache.restore(stored.extract() as never)
    }, [])
    return children
  }

  render(<Restore>{page('A')}</Restore>)
  await waitFor(() => expect(viewedSkus()).toEqual(['A', 'B', 'C']))
})

it('replaces the product with the selected variant when leaving the page', async () => {
  client.writeQuery({ query: RecentlyViewedProductsDocument, data: list('B') })
  const { rerender } = render(page('A'))
  await waitFor(() => expect(viewedSkus()).toEqual(['A', 'B']))

  mocks.variant = { sku: 'A-red', url_key: 'a-red', url_rewrites: [{ url: 'a-red' }] }
  rerender(page('A'))
  leavePage()
  await waitFor(() => expect(viewedSkus()).toEqual(['A-red', 'B']))
})

it('does not write the list again when the last viewed product did not change', async () => {
  render(page('A'))
  await waitFor(() => expect(viewedSkus()).toEqual(['A']))

  const writeQuery = vi.spyOn(client, 'writeQuery')
  const query = vi.spyOn(client, 'query')
  leavePage()
  await query.mock.results[0].value
  await Promise.resolve()
  expect(writeQuery).not.toHaveBeenCalled()
})

it('limits the list to maxCount', async () => {
  client.writeQuery({ query: RecentlyViewedProductsDocument, data: list('B', 'C', 'D') })
  render(page('A'))
  await waitFor(() => expect(viewedSkus()).toEqual(['A', 'B', 'C']))
})
