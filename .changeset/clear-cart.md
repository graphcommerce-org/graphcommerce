---
'@graphcommerce/magento-cart-items': minor
'@graphcommerce/google-datalayer': minor
'@graphcommerce/magento-graphcms': patch
'@graphcommerce/magento-open-source': patch
'@graphcommerce/magento-storyblok': patch
---

`ClearCart` removes all products from the cart with the `clearCart` mutation, after a confirmation dialog. The button renders from Magento 2.4.9. The Google datalayer sends one `remove_from_cart` event with all removed products. The cart page of the examples shows the button below the cart items.
