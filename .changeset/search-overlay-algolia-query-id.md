---
'@graphcommerce/magento-search-overlay': patch
---

Fix Algolia click and conversion events of products in the search overlay that had no `queryID`. `SearchOverlayProducts` passed only `items` to `ProductListItemsBase`, so `algolia_queryID` did not reach the Algolia query context.
