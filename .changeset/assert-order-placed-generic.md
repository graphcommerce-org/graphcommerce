---
'@graphcommerce/magento-cart-payment-method': patch
---

`assertOrderPlaced` keeps the type of the result it checks, so the fields of the payment method mutation stay available after the check.
