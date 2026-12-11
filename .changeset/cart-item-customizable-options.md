---
'@graphcommerce/magento-cart-items': patch
---

Fixed a client-side exception on the success page, caused by cart items without `customizable_options` in the cache. The `google-datalayer` fragment in the `setPaymentMethodOnCart` response writes these items.
