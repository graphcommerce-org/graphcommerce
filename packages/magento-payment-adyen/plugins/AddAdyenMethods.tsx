import { useCartQuery } from '@graphcommerce/magento-cart'
import type { PaymentMethodContextProviderProps } from '@graphcommerce/magento-cart-payment-method'
import { GetPaymentMethodContextDocument } from '@graphcommerce/magento-cart-payment-method/PaymentMethodContext/GetPaymentMethodContext.gql'
import type { PluginConfig, PluginProps } from '@graphcommerce/next-config'
import { filterNonNullableKeys } from '@graphcommerce/next-ui'
import { useMemo } from 'react'
import { AdyenPaymentHandler } from '../components/AdyenPaymentHandler/AdyenPaymentHandler'
import { adyenRedirect } from '../index'

export const config: PluginConfig = {
  type: 'component',
  module: '@graphcommerce/magento-cart-payment-method',
}

/** Adyen methods that need a form or a terminal. */
const withoutRedirect = ['adyen_cc', 'adyen_oneclick', 'adyen_giftcard', 'adyen_pos_cloud']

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
        filterNonNullableKeys(available)
          .filter(
            ({ code }) =>
              code.startsWith('adyen_') &&
              !code.endsWith('_vault') &&
              !withoutRedirect.includes(code),
          )
          .map(({ code }) => [code, adyenRedirect]),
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
