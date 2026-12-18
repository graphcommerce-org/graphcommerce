---
'@graphcommerce/magento-search': patch
---

Fix the query string in the search field, such as `shoe?gclid=abc` on `/search/shoe?gclid=abc`. `useSearchPageAndParam` leaves the query string out of the search term.
