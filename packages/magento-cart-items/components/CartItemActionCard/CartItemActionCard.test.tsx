// @vitest-environment happy-dom

import { createTheme, ThemeProvider } from '@mui/material'
import { cleanup, render } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import type { CartItemFragment } from '../../Api/CartItem.gql'
import { CartItemActionCard } from './CartItemActionCard'

vi.mock('@graphcommerce/image', () => ({ Image: () => null }))
vi.mock('@graphcommerce/magento-cart/hooks', () => ({ useDisplayInclTax: () => false }))
vi.mock('@graphcommerce/magento-product', () => ({
  productPath: (urlKey: string) => `/p/${urlKey}`,
}))
vi.mock('@graphcommerce/magento-store', () => ({
  Money: () => null,
  PriceModifiersList: () => null,
}))
vi.mock('@lingui/react/macro', () => ({
  Trans: ({ children }: { children: ReactNode }) => children,
}))
vi.mock('../RemoveItemFromCart/RemoveItemFromCart', () => ({ RemoveItemFromCart: () => null }))
vi.mock('../UpdateItemQuantity/UpdateItemQuantity', () => ({ UpdateItemQuantity: () => null }))

const theme = Object.assign(createTheme({ cssVariables: { nativeColor: true } }), {
  spacings: { xxs: '10px', xs: '12px', sm: '15px', md: '20px', lg: '30px' },
})

afterEach(() => cleanup())

it('renders a cart item that the cache holds without customizable_options', () => {
  // The success page reads the cart with returnPartialData. The google-datalayer fragment in the
  // setPaymentMethodOnCart response writes the items without customizable_options.
  const cartItem = {
    __typename: 'SimpleCartItem',
    uid: 'MQ==',
    quantity: 1,
    prices: { price: { value: 10, currency: 'EUR' } },
    product: {
      __typename: 'SimpleProduct',
      uid: 'Mg==',
      name: 'Joust Duffle Bag',
      url_key: 'joust-duffle-bag',
    },
  } as unknown as CartItemFragment

  const { container } = render(
    <ThemeProvider theme={theme}>
      <CartItemActionCard cartItem={cartItem} readOnly />
    </ThemeProvider>,
  )

  expect(container.textContent).toContain('Joust Duffle Bag')
})

it('shows Edit options for a product with options that the customer left empty', () => {
  const cartItem = {
    __typename: 'SimpleCartItem',
    uid: 'MQ==',
    quantity: 1,
    customizable_options: [],
    prices: { price: { value: 10, currency: 'EUR' } },
    product: {
      __typename: 'SimpleProduct',
      uid: 'Mg==',
      name: 'Joust Duffle Bag',
      url_key: 'joust-duffle-bag',
      options: [{ uid: 'Mw==' }],
    },
  } as unknown as CartItemFragment

  const { container } = render(
    <ThemeProvider theme={theme}>
      <CartItemActionCard cartItem={cartItem} />
    </ThemeProvider>,
  )

  expect(container.textContent).toContain('Edit options')
})
