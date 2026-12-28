# @graphcommerce/sendplane-storyblok

The Storyblok row `row_sendplane` renders a form from
[`@graphcommerce/sendplane`](../sendplane/README.md).

## Installation

1. Add the packages and set the API key of Sendplane:

   ```bash
   yarn add @graphcommerce/sendplane @graphcommerce/sendplane-storyblok
   ```

   ```bash
   GC_SENDPLANE_API_KEY="sk_live_..."
   ```

2. Copy
   [`row_sendplane.json`](../../examples/magento-storyblok/.storyblok/components/row_sendplane.json)
   to `.storyblok/components/` and add `row_sendplane` to the
   `component_whitelist` of the `body` field in `page.json`. Then push the
   components:

   ```bash
   yarn storyblok:push
   ```

3. Register [`RowSendplane`](./components/RowSendplane.tsx) in `storyblokInit`:

   ```tsx
   import { RowSendplane } from '@graphcommerce/sendplane-storyblok'

   export const getStoryblokApi = storyblokInit({
     accessToken: storyblok.accessToken,
     use: [apiPlugin],
     components: {
       row_sendplane: RowSendplane,
     },
   })
   ```

4. Add the row to a story and set `Form ID` to the ID of the form from the
   Sendplane dashboard.

## Fields in the static HTML

The plugin [`sendplaneFetchStory`](./plugins/sendplaneFetchStory.ts) sets the
form on each `row_sendplane` blok when `fetchStory` has an Apollo client:

```tsx
const story = await fetchStory(slug, { preview, locale }, staticClient)
```
