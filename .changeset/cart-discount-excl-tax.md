---
'@graphcommerce/magento-cart': patch
---

Fix a too low discount in a cart that shows prices excluding tax with the Magento default tax settings, caused by `CartTotals` removing tax from a discount without tax. `CartTotals` takes the discount without tax from `subtotal_with_discount_excluding_tax`. With catalog prices including tax and "Apply Discount On Prices" excluding tax, the cart shows the discount of Magento, which includes tax.
