---
'@graphcommerce/magento-storyblok': patch
---

Fix `yarn storyblok:bootstrap` that left stories empty in a Storyblok space in development mode. The script saves each story as a draft and then publishes the stories. When Storyblok refuses a publish, the script lists the stories that are drafts. An image in a rich text refers to the asset in the new space. The script stops with an error when a push of the Storyblok CLI fails.
