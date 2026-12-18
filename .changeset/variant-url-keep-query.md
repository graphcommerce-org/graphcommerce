---
'@graphcommerce/magento-product-configurable': patch
---

Fix the loss of the querystring, such as `utm_source` or `gclid`, when a visitor selects a variant of a configurable product with `configurableVariantValues.url` enabled.
