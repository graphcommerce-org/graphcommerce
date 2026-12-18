---
'@graphcommerce/algolia-categories': patch
'@graphcommerce/algolia-products': patch
---

Fix the links of nested categories in Algolia category search results: they went to `/tops` instead of `/women/tops`. The `url_path` of a category hit is now the full path, without the path of the base link URL and without the category URL suffix.
