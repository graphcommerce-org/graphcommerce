import { renderToString } from 'react-dom/server'
import { expect, it, vi } from 'vitest'
import { productListLink } from '../../hooks/useProductListLink'
import { parseParams, useRouterFilterParams } from './filteredProductList'
import type { ProductListParams } from './filterTypes'

const router = vi.hoisted(() => ({ asPath: '' }))
vi.mock('next/router', () => ({ useRouter: () => router }))

function PageTwoLink() {
  const { params } = useRouterFilterParams({ filterTypes: {} })
  return params ? productListLink({ ...params, currentPage: 2 }) : null
}

function Shallow(props: { params: ProductListParams | undefined }) {
  return String(useRouterFilterParams({ filterTypes: { colors: 'SELECT' }, ...props }).shallow)
}

it('leaves the query string of the request out of the pagination links', () => {
  router.asPath = '/shoes?gclid=abc'

  expect(renderToString(<PageTwoLink />)).toBe('/shoes/page/2')
})

it.each([
  ['/search/shirt', 'shirt', []],
  ['/search/snacky%20socks', 'snacky socks', []],
  ['/search/snacky%20socks/q/colors/Black', 'snacky socks', ['q', 'colors', 'Black']],
  ['/search/caf%C3%A9', 'café', []],
  ['/search/black%26white', 'black&white', []],
])('reads the params of the server from the search URL %s', (asPath, search, query) => {
  router.asPath = asPath
  // The server reads the decoded term from the route params.
  const params = parseParams(`search/${search}`, query, { colors: 'SELECT' }, search)

  expect(renderToString(<Shallow params={params} />)).toBe('false')
})
