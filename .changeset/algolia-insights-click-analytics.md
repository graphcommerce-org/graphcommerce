---
'@graphcommerce/algolia-insights': patch
'@graphcommerce/algolia-personalization': patch
---

Fix missing click and conversion events after a search when `@graphcommerce/algolia-insights` is active without `@graphcommerce/algolia-personalization`. Only the personalization package requested `clickAnalytics`, so Algolia returned no `queryID`.
