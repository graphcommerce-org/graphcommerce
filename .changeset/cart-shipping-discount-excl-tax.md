---
'@graphcommerce/magento-cart': patch
---

Fix a too high shipping discount in a cart that shows prices excluding tax on Magento 2.4.7 and later, caused by the tax in a shipping discount on prices including tax. `CartTotals` removes the tax from a shipping discount in the same ratio as from the item discounts.
