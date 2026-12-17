---
'@graphcommerce/magento-graphql': patch
---

Fix repeated GraphQL requests on the product page, the cart item edit page and the shipping step: the Apollo cache keys each product, category and cart item by its `uid`, so each store and customer group has its own product prices.
