---
'@graphcommerce/storyblok-ui': patch
---

`RichText` renders a table as the Storyblok editor shows it: the rows are in a `tbody`, the columns have the widths of the editor, and merged cells, cell background colours and header cells have their styling. The `table` key of `sxRenderer` styles the box around the table, which scrolls when the table is wider than the page.
