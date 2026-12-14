---
'@graphcommerce/magento-search': minor
'@graphcommerce/magento-search-overlay': minor
---

Send fewer search requests while a visitor types. The search field and the search overlay search one time, 400 ms after the last keystroke, and only for a term of 3 or more characters. A term that is typed on a different page opens the search page one time. The `searchWait` and `searchMinLength` props of `SearchField` and `SearchOverlay` change both values.
