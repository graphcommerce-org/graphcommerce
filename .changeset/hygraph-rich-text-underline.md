---
'@graphcommerce/hygraph-ui': patch
---

Fix underlined text of a Hygraph rich text field showing as plain text: `RichText` reads the `underline` mark that Hygraph sends. If your project sets `underlined` in `renderers` or `sxRenderer`, rename the key to `underline`.
