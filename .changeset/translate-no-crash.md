---
'@graphcommerce/next-ui': patch
---

A page that the browser translates (Chrome, Google Translate) does not crash anymore. `<DocumentHeadStart/>` patches `removeChild` and `insertBefore` before React hydrates. `<NumberFormat/>` has `translate="no"`, so a translated price shows the new value after a change, for example a quantity change in the cart.
