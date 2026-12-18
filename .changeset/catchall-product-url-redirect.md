---
'@graphcommerce/magento-store': minor
'@graphcommerce/magento-graphcms': patch
'@graphcommerce/magento-open-source': patch
'@graphcommerce/magento-storyblok': patch
---

Fix a 404 on a product URL without `/p/`, such as an old Magento product URL. The catch-all page calls `redirectProductUrl` and redirects the URL to the product page.
