---
'@graphcommerce/magento-customer': patch
---

After logging in with history on the shop in the active tab (tracked by `FramerNextPages` in `Pages.tsx`) the overlay collapses and you go to the most recently visited page on that shop which is not an overlay in that tab. But if this isn't the case, the overlay stays and therefore a `router.back()` is wrong on this button. Continue shopping now opens the home page.
