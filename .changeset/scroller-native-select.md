---
'@graphcommerce/framer-scroller': patch
---

Fix a native select in an overlay that does not open on a mouse click, and a field in an overlay that does not get focus on a click on its adornment. The scroller ignores a mousedown in an `input`, `textarea`, `select` or `.MuiInputBase-root`.
