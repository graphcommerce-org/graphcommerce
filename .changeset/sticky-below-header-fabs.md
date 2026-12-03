---
'@graphcommerce/next-ui': patch
---

On desktop, `StickyBelowHeader` aligns with the menu fab and the cart fab. A project without fabs sets the top in `components/theme.ts`:

```ts
MuiContainer: {
  styleOverrides: {
    root: {
      '&.StickyBelowHeader-root': {
        [theme.breakpoints.up('md')]: { top: `${theme.page.vertical} !important` },
      },
    },
  },
},
```
