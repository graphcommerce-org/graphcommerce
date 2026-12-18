---
'@graphcommerce/hygraph-ui': patch
---

Fix broken SVG images from Hygraph. `Asset` sent SVG files to the Next.js image optimizer, which refuses them.
