---
'@graphcommerce/storyblok-ui': minor
'@graphcommerce/magento-storyblok': minor
---

The Storyblok example has new rows: `row_accordion` with FAQ groups in the global config, `row_asset`, `row_blog`, `row_callout`, `row_category` and `row_shop_the_look_swiper`. A richtext field accepts the bloks `content_asset` and `content_button`. `row_links` has the variants Grid and Buttons. The global config has a notice above the header. The `h6` of the theme has `font-weight: 600`, which prevents synthetic bold in Chrome on macOS.

`fetchStory` and `useStoryblokState` call `resolveStoryblokBloks`. It writes the products on `row_product` and `shop_the_look_hotspot` bloks and the latest blog stories on `row_blog` bloks. `findBloks` returns the bloks of one component in a blok tree. A blok in a `RichText` has a bottom margin of `1em`.

Breaking for content: `row_hero_banner` holds its banners in the field `hero_banners` (bloks of `hero_banner`) and has the variants Swipeable, Grid and Half. Move the fields `asset`, `copy` and `page_links` of each existing `row_hero_banner` to a nested `hero_banner`.
