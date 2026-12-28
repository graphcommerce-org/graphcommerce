---
'@graphcommerce/next-ui': patch
'@graphcommerce/magento-open-source': patch
---

Fix proxy plugins that do not run on the home page of a locale (`/`, `/nl`). With i18n, Next puts a locale segment before each matcher, and only a `'/'` entry matches the locale roots.
