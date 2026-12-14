import type { PaymentModule } from '@graphcommerce/magento-cart-payment-method'
import {
  AdyenComponentPaymentButton,
  AdyenComponentPaymentOptionsAndPlaceOrder,
} from './components/AdyenComponentPaymentOptionsAndPlaceOrder/AdyenComponentPaymentOptionsAndPlaceOrder'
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

/**
 * The payment module for each Adyen method with a component on the payment page: a card, SEPA
 * Direct Debit, Apple Pay, Google Pay and PayPal.
 */
export const adyenComponent: PaymentModule = {
  PaymentOptions: AdyenComponentPaymentOptionsAndPlaceOrder,
  PaymentPlaceOrder: () => null,
  PaymentButton: AdyenComponentPaymentButton,
  PaymentActionCard: AdyenPaymentActionCard,
  expandMethods: (available) => {
    // Apple Pay needs a secure page and a browser with Apple Pay.
    if (available.code === 'adyen_applepay') {
      try {
        if (
          window.location.protocol !== 'https:' ||
          typeof ApplePaySession === 'undefined' ||
          !ApplePaySession.canMakePayments()
        )
          return []
      } catch {
        // Safari throws in an iframe of a different origin without `allow="payment"`.
        return []
      }
    }

    // The Adyen type of a card payment is `scheme`.
    const child = available.code === 'adyen_cc' ? 'scheme' : available.code.replace('adyen_', '')
    return [{ ...available, child }]
  },
}
