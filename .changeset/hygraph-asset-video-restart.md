---
'@graphcommerce/hygraph-ui': patch
---

Fix Hygraph videos that start from the beginning each time `Asset` renders again. `Asset` created a new video component on each render.
