---
'@graphcommerce/next-ui': patch
---

Fix the logo on the home page with a URL hash, for example `/#reviews`: it is a link on the client and a `div` on the server, which gives a hydration error. `Logo` ignores the hash when it compares the URL with the home page.
