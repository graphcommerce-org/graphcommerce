---
'@graphcommerce/magento-product': minor
---

Add the `itemHeight` prop to `ProductListItemsBase`: the height of a product until it hydrates. A store with products that are higher than 500px sets it to the height of its products, so the product list keeps its layout when the products render.
