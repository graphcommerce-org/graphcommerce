---
'@graphcommerce/next-ui': patch
---

Back and forward navigation open a page at the scroll position the visitor left it: `LazyHydrate` renders its content at once when Next.js restores the scroll position of the page, also when a `height` is set.
