// @vitest-environment happy-dom

import { createTheme, ThemeProvider } from '@mui/material'
import { cleanup, render } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import { CartTotals } from './CartTotals'

const money = (value: number) => ({ value, currency: 'USD' })

// A cart of the demo application: "Kids first! 20% off" on prices including 7.25% tax.
const prices = {
  subtotal_excluding_tax: money(44.25),
  subtotal_including_tax: money(47.46),
  subtotal_with_discount_excluding_tax: money(35.39),
  grand_total: money(37.97),
  discounts: [{ label: 'Kids first! 20% off', amount: money(9.49) }],
  applied_taxes: [{ label: 'VAT 7.25% (US)', amount: money(2.58) }],
}

const display = vi.hoisted(() => ({ inclTax: false }))

vi.mock('../../hooks', () => ({
  useCartQuery: () => ({ data: { cart: { prices, shipping_addresses: [] } } }),
  useDisplayInclTax: () => display.inclTax,
}))
vi.mock('@graphcommerce/magento-store', () => ({
  Money: ({ value }: { value?: number }) => <span>{value?.toFixed(2)}</span>,
}))
vi.mock('@lingui/react/macro', () => ({
  Trans: ({ children }: { children: ReactNode }) => children,
}))

const theme = Object.assign(createTheme({ cssVariables: { nativeColor: true } }), {
  spacings: { xxs: '10px', xs: '12px', sm: '15px', md: '20px', lg: '30px' },
})

const discountText = () =>
  render(
    <ThemeProvider theme={theme}>
      <CartTotals />
    </ThemeProvider>,
  ).getByText('Kids first! 20% off').nextSibling?.textContent

afterEach(() => cleanup())

it('shows the discount without tax in a cart that shows prices excluding tax', () => {
  display.inclTax = false
  // 44.25 - 8.86 + 2.58 = 37.97
  expect(discountText()).toBe('-8.86')
})

it('shows the discount of Magento in a cart that shows prices including tax', () => {
  display.inclTax = true
  expect(discountText()).toBe('-9.49')
})
