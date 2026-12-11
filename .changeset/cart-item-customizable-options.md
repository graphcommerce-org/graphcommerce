---
'@graphcommerce/magento-cart-items': patch
'@graphcommerce/google-datalayer': patch
---

Fixed a client-side exception on the success page, caused by cart items without `customizable_options` in the cache. `google-datalayer` adds `CartItems` to the `setPaymentMethodOnCart` response, so the cache holds each cart item with all its data. As a fallback, `CartItemActionCard` treats missing `customizable_options` as an empty list.
