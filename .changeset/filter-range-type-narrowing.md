---
'@graphcommerce/magento-product': patch
---

Fix a type error in `toProductListParams` with a Magento schema that has no range filter in `ProductAttributeFilterInput`, for example when the price is not filterable.
