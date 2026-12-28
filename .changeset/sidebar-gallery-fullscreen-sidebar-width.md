---
'@graphcommerce/next-ui': patch
---

The sidebar of the fullscreen `SidebarGallery` keeps its measured width while it slides out. With a fixed width, the text of a sidebar with a different width in the project moved to new lines at the start of the animation. `SidebarGallery` runs one fullscreen route change at a time: a double click on the image gives no "Cancel rendering route" error, and a double close stays on the page. The fullscreen gallery accepts focus, so MUI logs no "The modal content node does not accept focus" error.
