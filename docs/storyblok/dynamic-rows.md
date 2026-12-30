---
menu: Dynamic rows
---

# Storyblok dynamic rows

A dynamic row shows rows on each page that matches its conditions. The rows show
at the position of a slot in the body of the page.

The [magento-storyblok example](../../examples/magento-storyblok) shows a
callout on each product page of an art sock of at most € 7.50:

1. Add the block
   [`Dynamic Row Slot`](../../examples/magento-storyblok/.storyblok/components/dynamic_row_slot.json)
   to the body of the story `global/pdp`, after the product specifications. A
   slot has a name and optional default rows. Set the name to `pdp-after-specs`.
2. Create a story of the content type
   [`Dynamic Row`](../../examples/magento-storyblok/.storyblok/components/dynamic_row.json)
   in the folder `global/dynamic-rows`:

   | Field      | Value                                                                   |
   | ---------- | ----------------------------------------------------------------------- |
   | Slot       | `pdp-after-specs`                                                       |
   | Conditions | `Condition And` with the two conditions below                           |
   |            | `Condition Or`: `categories.url_path` is `men/art` or `heren/kunst`     |
   |            | `Condition Number`: `price_range.minimum_price.final_price.value` ≤ 7.5 |
   | Rows       | A `Row Callout`                                                         |

3. Give the product to [`fetchStory`](../../packages/storyblok-ui/lib/fetch.ts)
   and to
   [`useStoryblokState`](../../packages/storyblok-ui/lib/useStoryblokState.ts)
   as `properties`. `fetchStory` fetches the story and writes the rows of each
   matching dynamic row on the slot. `useStoryblokState` does the same in the
   Visual Editor after each edit.

   ```tsx
   // pages/p/[url].tsx
   function ProductPage(props: Props) {
     const story = useStoryblokState(props.story, product)
   }

   export const getStaticProps: GetPageStaticProps = async (context) => {
     const product = productPage.then((pp) =>
       pp.products?.items?.find((p) => p?.url_key === urlKey),
     )
     const storyPage = fetchStory(
       'global/pdp',
       { ...context, properties: product },
       staticClient,
     )
   }
   ```

4. Render the body with
   [`RowRenderer`](../../examples/magento-storyblok/components/Storyblok/RowRenderer.tsx).
   It renders the rows of a slot in the place of the slot.

## Slot

- The rows of each dynamic row that matches replace the default rows of the
  slot.
- The default rows show when no dynamic row matches.
- A dynamic row fills each slot with its name, on each page that gives
  `properties`.

## Conditions

A dynamic row matches when one of its conditions matches.

| Block              | Matches when                                                    |
| ------------------ | --------------------------------------------------------------- |
| `Condition Text`   | A value at `Property` is equal to `Value`.                      |
| `Condition Number` | A value at `Property` is equal to, at most or at least `Value`. |
| `Condition And`    | Each nested condition matches.                                  |
| `Condition Or`     | One nested condition matches.                                   |

`Property` is a dot path in the `properties` of the page. A path through an
array gives the values of each item: `categories.url_path` gives the URL path of
each category of the product.

Magento translates `url_path` for each store view. `categories.uid` is the same
in each store view.

## Visual Editor

- A page shows a marker at each slot:
  [`DynamicRowSlot`](../../examples/magento-storyblok/components/Storyblok/DynamicRowSlot/DynamicRowSlot.tsx).
  Click the marker to edit the name and the default rows.
- The rows of a dynamic row are editable in the dynamic row story.
  [`pages/global/dynamic-rows/[url].tsx`](../../examples/magento-storyblok/pages/global/dynamic-rows/[url].tsx)
  is the preview of a story in the folder `global/dynamic-rows`.

## Add dynamic rows to an existing project

1. Copy `dynamic_row.json`, `dynamic_row_slot.json` and the four
   `condition_*.json` files from
   [`.storyblok/components`](../../examples/magento-storyblok/.storyblok/components)
   to your project.
2. Add `dynamic_row_slot` to the `component_whitelist` of the field `body` in
   your `page.json`.
3. Run `yarn storyblok:push` and `yarn storyblok:types`.
4. Copy `DynamicRowSlot.tsx` and `pages/global/dynamic-rows/[url].tsx`, register
   `dynamic_row_slot: DynamicRowSlot` in `lib/storyblok.ts`, and copy the slot
   lines of `RowRenderer.tsx`.
