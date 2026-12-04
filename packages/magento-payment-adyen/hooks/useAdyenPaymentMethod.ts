import { useCartQuery } from '@graphcommerce/magento-cart'
import { useMemo } from 'react'
import { UseAdyenPaymentMethodsDocument } from './UseAdyenPaymentMethods.gql'

/** The Adyen payment method of a type, such as `ideal` or `scheme`, with its icon. */
export function useAdyenPaymentMethod(type: string) {
  const methods = useCartQuery(UseAdyenPaymentMethodsDocument).data?.adyenPaymentMethods

  return useMemo(() => {
    const method = methods?.paymentMethodsResponse?.paymentMethods?.find((m) => m?.type === type)
    if (!method) return undefined

    // Magento returns the icon of `scheme` with the type `card`.
    const iconType = type === 'scheme' ? 'card' : type
    const icon = methods?.paymentMethodsExtraDetails?.find((e) => e?.type === iconType)?.icon

    return { ...method, icon }
  }, [methods, type])
}
