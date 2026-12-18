---
'@graphcommerce/next-ui': patch
---

Fix the hover menu that does not open a submenu on hover after the navigation opens. `NavigationOverlay` resets `animating` after `animationDuration`, also when the open animation does not change the layout.
