---
'@graphcommerce/algolia-products': patch
---

Fix missing categories in the category filter of Algolia product lists when the store has more than 20 categories. The category list query had no `pageSize`, so Magento returned 20 categories.
