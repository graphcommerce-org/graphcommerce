import type { PaymentModule } from '@graphcommerce/magento-cart-payment-method'
import { AdyenPaymentActionCard } from './components/AdyenPaymentActionCard/AdyenPaymentActionCard'
import { AdyenPaymentOptionsAndPlaceOrder } from './components/AdyenPaymentOptionsAndPlaceOrder/AdyenPaymentOptionsAndPlaceOrder'

/** The payment module for each Adyen method that redirects the customer, such as `adyen_ideal`. */
export const adyenRedirect: PaymentModule = {
  PaymentOptions: AdyenPaymentOptionsAndPlaceOrder,
  PaymentPlaceOrder: () => null,
  PaymentActionCard: AdyenPaymentActionCard,
  // The Adyen type of a method is the Magento code without the prefix.
  expandMethods: (available) => [{ ...available, child: available.code.replace('adyen_', '') }],
}
