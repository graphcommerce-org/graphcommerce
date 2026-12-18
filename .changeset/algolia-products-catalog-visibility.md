---
'@graphcommerce/algolia-products': patch
---

Fix the product selection of category pages with Algolia: they showed products with visibility "Search" and left out products with visibility "Catalog". `getSearchResultsInput` changed a `null` search into an empty string, so the visibility filter selected "Search".
