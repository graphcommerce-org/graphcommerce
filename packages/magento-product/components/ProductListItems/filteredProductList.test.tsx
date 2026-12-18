import { renderToString } from 'react-dom/server'
import { expect, it, vi } from 'vitest'
import { productListLink } from '../../hooks/useProductListLink'
import { parseParams, useRouterFilterParams } from './filteredProductList'

const router = vi.hoisted(() => ({ asPath: '' }))
vi.mock('next/router', () => ({ useRouter: () => router }))

function PageTwoLink() {
  const { params } = useRouterFilterParams({ filterTypes: {} })
  return params ? productListLink({ ...params, currentPage: 2 }) : null
}

it('leaves the query string of the request out of the pagination links', () => {
  router.asPath = '/shoes?gclid=abc'
  expect(renderToString(<PageTwoLink />)).toBe('/shoes/page/2')
})

function SearchTerm() {
  return useRouterFilterParams({ filterTypes: {} }).params?.search
}

it.each(['100%', 'a+b'])('decodes the search term %s one time', (term) => {
  router.asPath = `/search/${encodeURIComponent(term)}`
  expect(renderToString(<SearchTerm />)).toBe(term)
  // The server reads the decoded term from the route params.
  expect(parseParams(`search/${term}`, [], {}, term)?.search).toBe(term)
})
