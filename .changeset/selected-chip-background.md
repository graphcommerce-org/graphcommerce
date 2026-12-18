---
'@graphcommerce/next-ui': patch
---

Fix the transparent background of a selected filter chip in light mode and on hover. `OverlayOrPopperChip` gives the `hoverOpacity` CSS variable to `theme.lighten` as text, so CSS `calc()` does the calculation.
