---
'@graphcommerce/next-ui': patch
'@graphcommerce/magento-graphcms': patch
'@graphcommerce/magento-open-source': patch
'@graphcommerce/magento-storyblok': patch
---

Keyboard focus and screen readers stay out of the page behind the open `NavigationOverlay`: `useNavigationSelection()` returns one shared selection, and `LayoutDefault` uses that selection to be `inert` while the menu is open.
