---
'@graphcommerce/magento-store': patch
---

Fix a page crash when a price or currency symbol renders before the store configuration is loaded. `Money` and `CurrencySymbol` render nothing without a currency, because `Intl.NumberFormat` throws a RangeError on an empty currency.
