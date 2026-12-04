import { useCartQuery } from '@graphcommerce/magento-cart'
import type { PaymentMethodContextProviderProps } from '@graphcommerce/magento-cart-payment-method'
import { GetPaymentMethodContextDocument } from '@graphcommerce/magento-cart-payment-method/PaymentMethodContext/GetPaymentMethodContext.gql'
import type { PluginConfig, PluginProps } from '@graphcommerce/next-config'
import { filterNonNullableKeys } from '@graphcommerce/next-ui'
import { useMemo } from 'react'
import { AdyenPaymentHandler } from '../components/AdyenPaymentHandler/AdyenPaymentHandler'
import { adyenForm, adyenRedirect } from '../index'

export const config: PluginConfig = {
  type: 'component',
  module: '@graphcommerce/magento-cart-payment-method',
}

/** Adyen methods with a form on the payment page. */
const withForm = ['adyen_cc', 'adyen_sepadirectdebit']

/** Adyen methods that need a wallet button, a different form or a terminal. */
const disabled = [
  'adyen_applepay',
  'adyen_googlepay',
  'adyen_paypal',
  'adyen_amazonpay',
  'adyen_oneclick',
  'adyen_giftcard',
  'adyen_pos_cloud',
]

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
              code.startsWith('adyen_') && !code.endsWith('_vault') && !disabled.includes(code),
          )
          .map(({ code }) => [code, withForm.includes(code) ? adyenForm : adyenRedirect]),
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
