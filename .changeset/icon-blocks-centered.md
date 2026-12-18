---
'@graphcommerce/next-ui': patch
---

Fix the `IconBlocks` row that sticks to the left side of a container wider than 820px. `IconBlocks` gives `maxWidth='820px'` to the `Row`, like `ButtonLinkList`, so the row is centered with the correct padding.
