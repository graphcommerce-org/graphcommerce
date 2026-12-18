---
'@graphcommerce/magento-search-overlay': patch
'@graphcommerce/magento-search': minor
---

The search overlay loads the products and the categories of a term in one GraphQL operation. With `@graphcommerce/algolia-products` and `@graphcommerce/algolia-categories`, a term costs one Algolia search request. The overlay sends its first search when the visitor types a term. `@graphcommerce/magento-search` exports the `SearchOverlay` query.
