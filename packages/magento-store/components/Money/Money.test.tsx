import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it, vi } from 'vitest'
import { Money } from './Money'

vi.mock('@graphcommerce/graphql', () => ({ useQuery: () => ({ data: undefined }) }))
vi.mock('next/router', () => ({ useRouter: () => ({ locale: 'en' }) }))
vi.mock('@graphcommerce/next-config/config', () => ({ storefront: [{ locale: 'en' }] }))

it('renders nothing for a value without a currency', () => {
  expect(renderToStaticMarkup(<Money value={10} />)).toBe('')
})

it('renders a value without a currency as a number', () => {
  const html = renderToStaticMarkup(<Money value={10} asNumber />)
  expect(html.replace(/<[^>]*>/g, '')).toBe('10.00')
})
