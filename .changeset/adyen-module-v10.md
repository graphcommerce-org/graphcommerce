---
'@graphcommerce/magento-payment-adyen': minor
---

Support version 10 and later of the Adyen Magento module. The plugin registers each `adyen_` payment method that redirects the customer, the storefront sends the return URL to Magento, and a cancelled payment unlocks the cart. Earlier versions of the Adyen Magento module do not work with this package. The export `adyen_hpp` is now `adyenRedirect`.
