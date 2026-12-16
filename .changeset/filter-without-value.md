---
'@graphcommerce/magento-product': patch
---

`toProductListParams` leaves a filter without a value out of the params. When a visitor deselects the last value of a filter and applies it, the product list comes from the cache and the browser sends no search.
