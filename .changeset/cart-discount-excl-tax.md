---
'@graphcommerce/magento-cart': patch
---

Fix the discount in a cart that shows prices excluding tax. `CartTotals` takes the discount without tax from `subtotal_with_discount_excluding_tax`, which Magento calculates with the setting "Apply Discount On Prices". Products minus discount plus tax is the grand total.
