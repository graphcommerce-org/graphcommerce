---
'@graphcommerce/magento-graphcms': patch
'@graphcommerce/magento-open-source': patch
'@graphcommerce/magento-storyblok': patch
---

Fix slow images after a server start with a large image cache: the first `/_next/image` requests waited until Next.js had read all files in `.next/cache/images`. The `next` patch of the examples serves images during this scan, and the scan reads only the file sizes.
