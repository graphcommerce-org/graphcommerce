---
'@graphcommerce/framer-scroller': patch
---

Fix the gallery image layout that breaks when a project passes `slotProps.box.sx` to `MotionImageAspect`. The `sx` of `slotProps.box` extends the default styles of the box.
