---
'@graphcommerce/algolia-categories': patch
---

Fix the loss of the `serve`, `plugins` and other mesh settings of the project when `@graphcommerce/algolia-categories` is active. Its mesh config plugin passed only `sources` and `additionalResolvers` on.
