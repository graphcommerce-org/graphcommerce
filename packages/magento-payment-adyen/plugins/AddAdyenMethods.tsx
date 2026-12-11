import { useCartQuery } from '@graphcommerce/magento-cart'
import type {
  PaymentMethodContextProviderProps,
  PaymentModule,
} from '@graphcommerce/magento-cart-payment-method'
import { GetPaymentMethodContextDocument } from '@graphcommerce/magento-cart-payment-method/PaymentMethodContext/GetPaymentMethodContext.gql'
import type { PluginConfig, PluginProps } from '@graphcommerce/next-config'
import { filterNonNullableKeys } from '@graphcommerce/next-ui'
import { useMemo } from 'react'
import { AdyenPaymentHandler } from '../components/AdyenPaymentHandler/AdyenPaymentHandler'
import { adyenComponent, adyenRedirect } from '../index'

export const config: PluginConfig = {
  type: 'component',
  module: '@graphcommerce/magento-cart-payment-method',
}

/** Adyen methods with a component of `@adyen/adyen-web` on the payment page. */
const withComponent = [
  'adyen_cc',
  'adyen_bcmc',
  'adyen_sepadirectdebit',
  'adyen_applepay',
  'adyen_googlepay',
  'adyen_paypal',
]

/** Adyen methods that send the customer to a payment page. */
const withRedirect = ['adyen_ideal', 'adyen_klarna', 'adyen_klarna_paynow', 'adyen_klarna_account']

/** Removes a `_vault` method, the stored payment details of a customer, from the checkout. */
const hidden: PaymentModule = {
  PaymentOptions: () => null,
  PaymentPlaceOrder: () => null,
  expandMethods: () => [],
}

export function PaymentMethodContextProvider(
  props: PluginProps<PaymentMethodContextProviderProps>,
) {
  const { modules, children, Prev, ...rest } = props

  const available = useCartQuery(GetPaymentMethodContextDocument).data?.cart
    ?.available_payment_methods

  const withAdyen = useMemo(
    () => ({
      ...modules,
      ...Object.fromEntries(
        // The checkout shows a method without a module as disabled.
        filterNonNullableKeys(available).flatMap(({ code }) => {
          if (!code.startsWith('adyen_')) return []
          if (code.endsWith('_vault')) return [[code, hidden]]
          if (withComponent.includes(code)) return [[code, adyenComponent]]
          return withRedirect.includes(code) ? [[code, adyenRedirect]] : []
        }),
      ),
    }),
    [available, modules],
  )

  return (
    <Prev {...rest} modules={withAdyen}>
      <AdyenPaymentHandler />
      {children}
    </Prev>
  )
}
