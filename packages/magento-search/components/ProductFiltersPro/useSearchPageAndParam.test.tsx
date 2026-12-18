import { renderToString } from 'react-dom/server'
import { useSearchPageAndParam } from './useSearchPageAndParam'

vi.mock('next/router', () => ({ useRouter: () => ({ asPath: '/search/shoe?gclid=abc' }) }))

function SearchParam() {
  return useSearchPageAndParam()[1]
}

it('leaves the query string of the request out of the search term', () => {
  expect(renderToString(<SearchParam />)).toBe('shoe')
})
