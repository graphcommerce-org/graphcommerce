import type { PaymentModule } from '@graphcommerce/magento-cart-payment-method'
import { AdyenFormPaymentOptionsAndPlaceOrder } from './components/AdyenFormPaymentOptionsAndPlaceOrder/AdyenFormPaymentOptionsAndPlaceOrder'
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

/** The payment module for each Adyen method with a form on the payment page, such as `adyen_cc`. */
export const adyenForm: PaymentModule = {
  PaymentOptions: AdyenFormPaymentOptionsAndPlaceOrder,
  PaymentPlaceOrder: () => null,
  PaymentActionCard: AdyenPaymentActionCard,
  // The Adyen type of a card payment is `scheme`.
  expandMethods: (available) => [
    {
      ...available,
      child: available.code === 'adyen_cc' ? 'scheme' : available.code.replace('adyen_', ''),
    },
  ],
}
