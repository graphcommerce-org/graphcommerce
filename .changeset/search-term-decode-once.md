---
'@graphcommerce/magento-product': patch
---

Fix a crash of the search page for a search term with a `%`, such as `100%`. `parseParams` and `useRouterFilterParams` decode the search term one time.
