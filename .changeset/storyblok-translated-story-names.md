---
'@graphcommerce/storyblok-ui': patch
---

`fetchStory`, `fetchStories` and `fetchAllStories` return the story name of the requested language. Storyblok returns `name` in the default language and the translated name in `translated_slugs`, so page titles, breadcrumbs and links showed the default language on a translated storefront.
