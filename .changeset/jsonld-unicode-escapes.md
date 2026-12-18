---
'@graphcommerce/next-ui': patch
---

Fix HTML entities such as `&apos;` in JSON-LD text and URLs. `JsonLd` escapes `<`, `>` and `&` as JSON unicode escapes.
