import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it, vi } from 'vitest'
import { CurrencySymbol } from './CurrencySymbol'

vi.mock('@graphcommerce/graphql', () => ({ useQuery: () => ({ data: undefined }) }))
vi.mock('next/router', () => ({ useRouter: () => ({ locale: 'en' }) }))
vi.mock('@graphcommerce/next-config/config', () => ({ storefront: [{ locale: 'en' }] }))

it('renders nothing without a currency', () => {
  expect(renderToStaticMarkup(<CurrencySymbol />)).toBe('')
})
