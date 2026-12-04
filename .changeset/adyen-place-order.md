---
'@graphcommerce/magento-payment-adyen': patch
'@graphcommerce/magento-cart-payment-method': patch
---

Adyen orders go to the Adyen payment page after Magento places them. `HppOptions` gave only `placeOrder` to `assertOrderPlaced`, so every Adyen order ended with the generic payment error. `assertOrderPlaced` keeps the type of the result it checks, so the fields of the payment method mutation stay available after the check.
