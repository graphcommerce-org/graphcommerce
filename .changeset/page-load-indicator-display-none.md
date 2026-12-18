---
'@graphcommerce/next-ui': patch
---

Fix the page load indicator that runs its animation on every page while it is hidden. `PageLoadIndicator` sets `display: none` when it is hidden and keeps the fade-out with `transition-behavior: allow-discrete`.
