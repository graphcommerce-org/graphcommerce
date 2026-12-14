---
'@graphcommerce/magento-graphql': patch
'@graphcommerce/magento-cart': patch
---

The Apollo cache stores each cart item by its `uid` and merges the fields of its product and of its configured variant. A mutation that returns a part of a cart item keeps the other fields of that item, so the payment page and the checkout success page show the complete cart. Each selection of a cart item must contain `uid`.
