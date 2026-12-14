// @vitest-environment happy-dom

import { createTheme, ThemeProvider } from '@mui/material'
import { cleanup, render } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import { CartTotals } from './CartTotals'

const money = (value: number | null) => ({ value, currency: 'USD' })

type Discount = { label: string; value: number; applied_to?: 'ITEM' | 'SHIPPING' }

const cart = vi.hoisted(() => ({
  inclTax: false,
  prices: {} as Record<string, unknown>,
}))

vi.mock('../../hooks', () => ({
  useCartQuery: () => ({ data: { cart: { prices: cart.prices, shipping_addresses: [] } } }),
  useDisplayInclTax: () => cart.inclTax,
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

function renderDiscounts(
  prices: { subtotal: number; subtotalInclTax: number; subtotalWithDiscount: number | null },
  discounts: Discount[],
  inclTax = false,
) {
  cart.inclTax = inclTax
  cart.prices = {
    subtotal_excluding_tax: money(prices.subtotal),
    subtotal_including_tax: money(prices.subtotalInclTax),
    subtotal_with_discount_excluding_tax: money(prices.subtotalWithDiscount),
    discounts: discounts.map((d) => ({
      label: d.label,
      applied_to: d.applied_to ?? null,
      amount: money(d.value),
    })),
    applied_taxes: [],
  }
  const { getByText } = render(
    <ThemeProvider theme={theme}>
      <CartTotals />
    </ThemeProvider>,
  )
  return discounts.map((d) => getByText(d.label).nextSibling?.textContent)
}

afterEach(() => cleanup())

it('shows a discount on prices excluding tax as Magento sends it', () => {
  // Magento default: 10% of 100.00 without tax
  const prices = { subtotal: 100, subtotalInclTax: 121, subtotalWithDiscount: 90 }
  expect(renderDiscounts(prices, [{ label: '10% off', value: 10 }])).toEqual(['-10.00'])
})

it('shows a discount on prices including tax without tax', () => {
  // Demo application: "Kids first! 20% off" on prices including 7.25% tax
  const prices = { subtotal: 44.25, subtotalInclTax: 47.46, subtotalWithDiscount: 35.39 }
  expect(renderDiscounts(prices, [{ label: 'Kids first! 20% off', value: 9.49 }])).toEqual([
    '-8.86',
  ])
})

it('divides the discount without tax over the discounts', () => {
  const prices = { subtotal: 100, subtotalInclTax: 121, subtotalWithDiscount: 85 }
  const discounts = [
    { label: '10% off', value: 12.1 },
    { label: '5% off', value: 6.05 },
  ]
  expect(renderDiscounts(prices, discounts)).toEqual(['-10.00', '-5.00'])
})

it('shows a shipping discount on prices including tax without tax', () => {
  // 10% off 121.00 and off the shipping of 12.10 (10.00 without tax)
  const prices = { subtotal: 100, subtotalInclTax: 121, subtotalWithDiscount: 88.79 }
  const discounts: Discount[] = [
    { label: '10% off', value: 12.1, applied_to: 'ITEM' },
    { label: '10% off shipping', value: 1.21, applied_to: 'SHIPPING' },
  ]
  expect(renderDiscounts(prices, discounts)).toEqual(['-10.00', '-1.00'])
})

it('shows the discount as Magento sends it without subtotal_with_discount_excluding_tax', () => {
  const prices = { subtotal: 100, subtotalInclTax: 121, subtotalWithDiscount: null }
  expect(renderDiscounts(prices, [{ label: '10% off', value: 12.1 }])).toEqual(['-12.10'])
})

it('shows the discount as Magento sends it in a cart that shows prices including tax', () => {
  const prices = { subtotal: 44.25, subtotalInclTax: 47.46, subtotalWithDiscount: 35.39 }
  expect(renderDiscounts(prices, [{ label: 'Kids first! 20% off', value: 9.49 }], true)).toEqual([
    '-9.49',
  ])
})
