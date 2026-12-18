---
'@graphcommerce/magento-product': patch
---

`parseParams` gives the same `url` for a search term on the server and in the browser, also for a term with an encoded character such as a space. The search page uses the server-rendered product list for such a term and sends no second search after the page load.
