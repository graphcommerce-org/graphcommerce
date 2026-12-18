---
'@graphcommerce/next-ui': patch
---

Fix the props types of the rows `HeroBanner`, `ColumnOneBoxed`, `ColumnTwo`, `ColumnTwoWithTop`, `ColumnThree`, `ParagraphWithSidebarSlide`, `Quote` and `SpecialBanner`. They accept the `ContainerSizingProps` of the `Row` that they render, for example `sizing`, `breakoutLeft` and `breakoutRight`.
