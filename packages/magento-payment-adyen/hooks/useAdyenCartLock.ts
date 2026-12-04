import type { CartLockState } from '@graphcommerce/magento-cart-payment-method'
import { useCartLock } from '@graphcommerce/magento-cart-payment-method'

type AdyenLockState = CartLockState & {
  adyen: string | null
  merchantReference?: string | null
  redirectResult?: string | null
}

export const useAdyenCartLock = () => useCartLock<AdyenLockState>()
