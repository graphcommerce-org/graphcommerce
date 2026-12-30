---
'@graphcommerce/storyblok-ui': minor
'@graphcommerce/magento-storyblok': minor
---

Dynamic rows for Storyblok. A `dynamic_row_slot` blok in a page body shows the rows of each `dynamic_row` story that has the name of the slot and a condition that matches the `properties` of the page. The slot shows its default rows when no story matches. Give the `properties`, such as the product of a product page, to `fetchStory` and `useStoryblokState`. `matchDynamicRowCondition` matches the conditions `condition_text`, `condition_number`, `condition_and` and `condition_or`. The Storyblok example has a slot after the product specifications and the preview page `global/dynamic-rows/[url]` for a `dynamic_row` story.
