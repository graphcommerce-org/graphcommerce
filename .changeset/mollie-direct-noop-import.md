---
'@graphcommerce/mollie-magento-payment': patch
---

Remove an import cycle between the Mollie payment methods and `@graphcommerce/magento-cart-payment-method`. The methods import `PaymentMethodOptionsNoop` from its own file, the same as MultiSafepay.
