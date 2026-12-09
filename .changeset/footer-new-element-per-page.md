---
'@graphcommerce/next-ui': patch
'@graphcommerce/magento-graphcms': patch
'@graphcommerce/magento-open-source': patch
'@graphcommerce/magento-storyblok': patch
---

`LayoutDefault` renders a new footer element for each page, so the move of the footer from one page to the next does not count as a layout shift after back and forward navigation. `Footer` renders its content at once on a page change, so a new footer is complete in its first frame. Projects with their own `components/Layout/LayoutDefault.tsx` add `key={routerKey}` from `usePageContext()` to the footer `div`.
