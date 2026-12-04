---
'@graphcommerce/magento-graphcms': patch
'@graphcommerce/magento-open-source': patch
'@graphcommerce/magento-storyblok': patch
---

Keyboard focus and screen readers stay out of the page behind the open `NavigationOverlay`: `LayoutNavigation` gives its navigation `selection` to `LayoutDefault`, and `LayoutDefault` is `inert` while the menu is open.
