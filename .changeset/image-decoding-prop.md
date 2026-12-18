---
'@graphcommerce/image': patch
---

Fix the ignored `decoding` prop of `Image`. An optimized image always got `decoding='async'`.
