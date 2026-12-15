---
'@graphcommerce/magento-product': minor
'@graphcommerce/magento-graphcms': patch
'@graphcommerce/magento-open-source': patch
'@graphcommerce/magento-storyblok': patch
---

Load the product list and its filter options in one GraphQL operation on the server. The category page and the search page use the new `ProductListWithFilters` query, so a page with an active filter costs one Algolia search request.
