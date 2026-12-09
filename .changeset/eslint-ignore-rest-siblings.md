---
'@graphcommerce/eslint-config-pwa': patch
---

Added `ignoreRestSiblings` and `argsIgnorePattern: '^_'` to `@typescript-eslint/no-unused-vars`. A component can take a prop out of `...rest` without using it, and a parameter that starts with `_` can stay unused.
