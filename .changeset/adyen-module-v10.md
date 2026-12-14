---
'@graphcommerce/magento-payment-adyen': minor
---

Support version 10 and later of the Adyen Magento module. The redirect methods iDEAL and Klarna send the return URL of the storefront to Magento, and a cancelled payment unlocks the cart. The checkout shows an Adyen method that the package does not support as disabled. Earlier versions of the Adyen Magento module do not work with this package. The export `adyen_hpp` is now `adyenRedirect`.
