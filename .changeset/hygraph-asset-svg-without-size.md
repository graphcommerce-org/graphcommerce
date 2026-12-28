---
'@graphcommerce/hygraph-ui': patch
---

Fix missing SVG images from Hygraph that have no width and height. `Asset` only rendered an image when Hygraph returned both.
