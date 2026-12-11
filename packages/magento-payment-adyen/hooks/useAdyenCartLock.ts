import type { CartLockState } from '@graphcommerce/magento-cart-payment-method'
import { useCartLock } from '@graphcommerce/magento-cart-payment-method'

type AdyenLockState = CartLockState & {
  adyen: string | null
  merchantReference?: string | null
  redirectResult?: string | null
}

export const useAdyenCartLock = () => useCartLock<AdyenLockState>()

/** The current page as the URL that Adyen sends the customer back to. */
export function adyenReturnUrl(cartId: string, method: string) {
  const url = new URL(window.location.href.replace(window.location.hash, ''))
  url.searchParams.set('cart_id', cartId)
  url.searchParams.set('locked', '1')
  url.searchParams.set('method', method)
  url.searchParams.set('adyen', '1')
  url.searchParams.set('merchantReference', 'MERCHANT_REFERENCE')

  // Magento replaces :merchantReference with the order number.
  return url.toString().replace('MERCHANT_REFERENCE', ':merchantReference')
}
