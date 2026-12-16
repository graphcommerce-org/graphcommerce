---
'@graphcommerce/magento-product': patch
'@graphcommerce/magento-search': patch
---

`useProductList` loads the product list and its filter options in one operation in the browser, and loads the filter options of a list one time. For a visitor with a private context, a category or search page costs one request for each page load and each filter change.
