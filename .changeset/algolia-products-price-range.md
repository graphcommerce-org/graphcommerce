---
'@graphcommerce/algolia-products': patch
---

Fix a crossed-out price of 0 for simple products and a crossed-out highest price for products with a price range in Algolia results. The minimum regular price now comes from `default`, and `percent_off` has the correct value.
