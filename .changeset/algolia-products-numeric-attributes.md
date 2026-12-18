---
'@graphcommerce/algolia-products': patch
---

Fix missing numeric and boolean attributes on products from Algolia, also the values `0` and `false`. `normalizeValue` changed each number and boolean into `null`.
