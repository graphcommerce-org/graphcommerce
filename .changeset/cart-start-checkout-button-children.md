---
'@graphcommerce/magento-cart': patch
---

Fix the start checkout button that ignores `buttonProps.children`. The children replace the "Start Checkout" label. `hideTotal` still hides the total.
