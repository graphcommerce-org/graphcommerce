# Change Log

## 11.0.0

### Minor Changes

- [#2699](https://github.com/graphcommerce-org/graphcommerce/pull/2699) [`f28586b`](https://github.com/graphcommerce-org/graphcommerce/commit/f28586b061f48cce3f3a70f7ec2c57f13868f8e1) - The packages export the modules that shops import from the package root: the types of `RichText`, `GetAddressesDocument`, `isSameAddress`, `isCartAddressACustomerAddress`, `AvailableShippingMethodFragment`, `AccountAddressFragment`, `CreateCustomerAddressDocument`, `UpdateCustomerAddressDocument`, `ValidatedPasswordElement`, `useCustomizableOptionPrice`, `UseAddProductsToCartActionFragment`, `useProductFiltersProSearchInput`, `useSearchPageAndParam`, `AddWishlistItemToCartProps` and `safeJsonLdReplacer`. ([@bramvanderholst](https://github.com/bramvanderholst))

- [#2759](https://github.com/graphcommerce-org/graphcommerce/pull/2759) [`d1fc266`](https://github.com/graphcommerce-org/graphcommerce/commit/d1fc2663aefed92bca5d3966588c2de98071ffd4) - `Asset` accepts `videoProps` to set the attributes of a video, such as `controls`, `poster` or `loop`. They override the default attributes. ([@bramvanderholst](https://github.com/bramvanderholst))

### Patch Changes

- [#2759](https://github.com/graphcommerce-org/graphcommerce/pull/2759) [`5789acb`](https://github.com/graphcommerce-org/graphcommerce/commit/5789acb4c07ca094d2b4635338984783d29133e0) - Fix broken SVG images from Hygraph. `Asset` sent SVG files to the Next.js image optimizer, which refuses them. ([@bramvanderholst](https://github.com/bramvanderholst))

- [#2759](https://github.com/graphcommerce-org/graphcommerce/pull/2759) [`93d9d2c`](https://github.com/graphcommerce-org/graphcommerce/commit/93d9d2cfc14e9fb300b21020dc26ee24b10f33d8) - Fix missing SVG images from Hygraph that have no width and height. `Asset` only rendered an image when Hygraph returned both. ([@bramvanderholst](https://github.com/bramvanderholst))

- [#2759](https://github.com/graphcommerce-org/graphcommerce/pull/2759) [`a27d867`](https://github.com/graphcommerce-org/graphcommerce/commit/a27d867afbaf397e2219f1d07fb248600a49d9a9) - Fix Hygraph videos that start from the beginning each time `Asset` renders again. `Asset` created a new video component on each render. ([@bramvanderholst](https://github.com/bramvanderholst))

- [#2750](https://github.com/graphcommerce-org/graphcommerce/pull/2750) [`72be92e`](https://github.com/graphcommerce-org/graphcommerce/commit/72be92e128260f69e5395619e24be0b82daaffd6) - `RichText` renders the `superscript` and `subscript` marks of Hygraph as `sup` and `sub`. ([@bramvanderholst](https://github.com/bramvanderholst))

- [#2750](https://github.com/graphcommerce-org/graphcommerce/pull/2750) [`fc6375e`](https://github.com/graphcommerce-org/graphcommerce/commit/fc6375ecff0f2384ed0c7ba96d2bf458254edb93) - Fix underlined text of a Hygraph rich text field showing as plain text: `RichText` reads the `underline` mark that Hygraph sends. If your project sets `underlined` in `renderers` or `sxRenderer`, rename the key to `underline`. ([@bramvanderholst](https://github.com/bramvanderholst))

- [#2740](https://github.com/graphcommerce-org/graphcommerce/pull/2740) [`4f1b6ea`](https://github.com/graphcommerce-org/graphcommerce/commit/4f1b6ea995b43e7d0ead95f9151226ec1134f575) - Add missing exports. ([@bramvanderholst](https://github.com/bramvanderholst))

- [#2707](https://github.com/graphcommerce-org/graphcommerce/pull/2707) [`abcfce1`](https://github.com/graphcommerce-org/graphcommerce/commit/abcfce130beaf5544a6ceec794fdeb99e4b3e3ba) - **Breaking change:** configuration fields are server-only, unless their definition in `Config.graphqls` has `@public`. In the browser, `@graphcommerce/next-config/config` resolves to a file with only the `@public` fields, so secrets such as `previewSecret` and `hygraphSecret` stay out of the client JavaScript and its source maps. Turbopack stops the build on a browser import of a server-only field. See [docs/upgrading/graphcommerce-10-to-11.md](docs/upgrading/graphcommerce-10-to-11.md). ([@paales](https://github.com/paales))

- [#2722](https://github.com/graphcommerce-org/graphcommerce/pull/2722) [`218478d`](https://github.com/graphcommerce-org/graphcommerce/commit/218478df4ebd9a8e5b89ff24cc2f45c2a0369d4a) - `RichText` renders all marks of a text together: a text that is bold, italic and underlined gets all three styles. Before, only one mark was rendered. ([@DivaniNL](https://github.com/DivaniNL))

## 11.0.0-canary.88

## 11.0.0-canary.87

## 11.0.0-canary.86

### Minor Changes

- [#2759](https://github.com/graphcommerce-org/graphcommerce/pull/2759) [`d1fc266`](https://github.com/graphcommerce-org/graphcommerce/commit/d1fc2663aefed92bca5d3966588c2de98071ffd4) - `Asset` accepts `videoProps` to set the attributes of a video, such as `controls`, `poster` or `loop`. They override the default attributes. ([@bramvanderholst](https://github.com/bramvanderholst))

### Patch Changes

- [#2759](https://github.com/graphcommerce-org/graphcommerce/pull/2759) [`5789acb`](https://github.com/graphcommerce-org/graphcommerce/commit/5789acb4c07ca094d2b4635338984783d29133e0) - Fix broken SVG images from Hygraph. `Asset` sent SVG files to the Next.js image optimizer, which refuses them. ([@bramvanderholst](https://github.com/bramvanderholst))

- [#2759](https://github.com/graphcommerce-org/graphcommerce/pull/2759) [`93d9d2c`](https://github.com/graphcommerce-org/graphcommerce/commit/93d9d2cfc14e9fb300b21020dc26ee24b10f33d8) - Fix missing SVG images from Hygraph that have no width and height. `Asset` only rendered an image when Hygraph returned both. ([@bramvanderholst](https://github.com/bramvanderholst))

- [#2759](https://github.com/graphcommerce-org/graphcommerce/pull/2759) [`a27d867`](https://github.com/graphcommerce-org/graphcommerce/commit/a27d867afbaf397e2219f1d07fb248600a49d9a9) - Fix Hygraph videos that start from the beginning each time `Asset` renders again. `Asset` created a new video component on each render. ([@bramvanderholst](https://github.com/bramvanderholst))

## 11.0.0-canary.85

### Patch Changes

- [#2740](https://github.com/graphcommerce-org/graphcommerce/pull/2740) [`4f1b6ea`](https://github.com/graphcommerce-org/graphcommerce/commit/4f1b6ea995b43e7d0ead95f9151226ec1134f575) - Add missing exports. ([@bramvanderholst](https://github.com/bramvanderholst))

## 11.0.0-canary.84

## 11.0.0-canary.83

## 11.0.0-canary.82

## 11.0.0-canary.81

## 11.0.0-canary.80

## 11.0.0-canary.79

## 11.0.0-canary.78

### Patch Changes

- [#2750](https://github.com/graphcommerce-org/graphcommerce/pull/2750) [`72be92e`](https://github.com/graphcommerce-org/graphcommerce/commit/72be92e128260f69e5395619e24be0b82daaffd6) - `RichText` renders the `superscript` and `subscript` marks of Hygraph as `sup` and `sub`. ([@bramvanderholst](https://github.com/bramvanderholst))

- [#2750](https://github.com/graphcommerce-org/graphcommerce/pull/2750) [`fc6375e`](https://github.com/graphcommerce-org/graphcommerce/commit/fc6375ecff0f2384ed0c7ba96d2bf458254edb93) - Fix underlined text of a Hygraph rich text field showing as plain text: `RichText` reads the `underline` mark that Hygraph sends. If your project sets `underlined` in `renderers` or `sxRenderer`, rename the key to `underline`. ([@bramvanderholst](https://github.com/bramvanderholst))

## 11.0.0-canary.77

## 11.0.0-canary.76

## 11.0.0-canary.75

## 11.0.0-canary.74

## 11.0.0-canary.73

## 11.0.0-canary.72

## 11.0.0-canary.71

## 11.0.0-canary.70

## 11.0.0-canary.69

## 11.0.0-canary.68

## 11.0.0-canary.67

## 11.0.0-canary.66

## 11.0.0-canary.65

## 11.0.0-canary.64

## 11.0.0-canary.63

## 11.0.0-canary.62

### Patch Changes

- [#2722](https://github.com/graphcommerce-org/graphcommerce/pull/2722) [`218478d`](https://github.com/graphcommerce-org/graphcommerce/commit/218478df4ebd9a8e5b89ff24cc2f45c2a0369d4a) - `RichText` renders all marks of a text together: a text that is bold, italic and underlined gets all three styles. Before, only one mark was rendered. ([@DivaniNL](https://github.com/DivaniNL))

## 11.0.0-canary.61

## 11.0.0-canary.60

## 11.0.0-canary.59

## 11.0.0-canary.58

## 11.0.0-canary.57

## 11.0.0-canary.56

## 11.0.0-canary.55

## 11.0.0-canary.54

## 11.0.0-canary.53

## 11.0.0-canary.52

## 11.0.0-canary.51

## 11.0.0-canary.50

### Patch Changes

- [#2707](https://github.com/graphcommerce-org/graphcommerce/pull/2707) [`abcfce1`](https://github.com/graphcommerce-org/graphcommerce/commit/abcfce130beaf5544a6ceec794fdeb99e4b3e3ba) - **Breaking change:** configuration fields are server-only, unless their definition in `Config.graphqls` has `@public`. In the browser, `@graphcommerce/next-config/config` resolves to a file with only the `@public` fields, so secrets such as `previewSecret` and `hygraphSecret` stay out of the client JavaScript and its source maps. Turbopack stops the build on a browser import of a server-only field. See [docs/upgrading/graphcommerce-10-to-11.md](docs/upgrading/graphcommerce-10-to-11.md). ([@paales](https://github.com/paales))

## 11.0.0-canary.49

## 11.0.0-canary.48

### Minor Changes

- [#2699](https://github.com/graphcommerce-org/graphcommerce/pull/2699) [`f28586b`](https://github.com/graphcommerce-org/graphcommerce/commit/f28586b061f48cce3f3a70f7ec2c57f13868f8e1) - The packages export the modules that shops import from the package root: the types of `RichText`, `GetAddressesDocument`, `isSameAddress`, `isCartAddressACustomerAddress`, `AvailableShippingMethodFragment`, `AccountAddressFragment`, `CreateCustomerAddressDocument`, `UpdateCustomerAddressDocument`, `ValidatedPasswordElement`, `useCustomizableOptionPrice`, `UseAddProductsToCartActionFragment`, `useProductFiltersProSearchInput`, `useSearchPageAndParam`, `AddWishlistItemToCartProps` and `safeJsonLdReplacer`. ([@bramvanderholst](https://github.com/bramvanderholst))

## 11.0.0-canary.47

## 11.0.0-canary.46

## 11.0.0-canary.45

## 10.1.0-canary.44

## 10.1.0-canary.43

## 10.1.0-canary.42

## 10.1.0-canary.41

## 10.1.0-canary.40

## 10.1.0-canary.39

## 10.1.0-canary.38

## 10.1.0-canary.37

## 10.1.0-canary.36

## 10.1.0-canary.35

## 10.1.0-canary.34

## 10.1.0-canary.33

## 10.1.0-canary.32

## 10.1.0-canary.31

## 10.1.0-canary.30

## 10.1.0-canary.29

## 10.1.0-canary.28

## 10.1.0-canary.27

## 10.1.0-canary.26

## 10.1.0-canary.25

## 10.1.0-canary.24

## 10.1.0-canary.23

## 10.1.0-canary.22

## 10.1.0-canary.21

## 10.1.0-canary.20

## 10.1.0-canary.19

## 10.1.0-canary.18

## 10.1.0-canary.17

## 10.1.0-canary.16

## 10.1.0-canary.15

## 10.1.0-canary.14

## 10.1.0-canary.13

## 10.1.0-canary.12

## 10.1.0-canary.11

## 10.1.0-canary.10

## 10.1.0-canary.9

## 10.1.0-canary.8

## 10.1.0-canary.7

## 10.1.0-canary.6

## 10.1.0-canary.5

## 10.1.0-canary.4

## 10.1.0-canary.3

## 10.0.4-canary.2

## 10.0.4-canary.1

## 10.0.4-canary.0

## 10.0.3

## 10.0.3-canary.0

## 10.0.2

## 10.0.2-canary.0

## 10.0.0

### Major Changes

- [#2546](https://github.com/graphcommerce-org/graphcommerce/pull/2546) [`ed9332a`](https://github.com/graphcommerce-org/graphcommerce/commit/ed9332a7f78966d932041d9a7725641edc92b28d) - ## GraphCommerce 10 - Turbopack Support

  This major release brings full Turbopack compatibility, dramatically improving development speed.

  ### 🚀 Turbopack-Compatible Interceptor System

  The entire plugin/interceptor system has been rewritten to work with Turbopack:

  - **No more Webpack plugins** - Removed `InterceptorPlugin` webpack plugin entirely
  - **File-based interception** - Original files are moved to `.original.tsx` and replaced with interceptor content
  - **Direct imports** - Interceptors import from `.original` files instead of embedding source
  - **New CLI commands**:
    - `graphcommerce codegen-interceptors` - Generate interceptor files
    - `graphcommerce cleanup-interceptors` - Reset interceptor system, restore original files
  - **Stable file hashing** - Deterministic interceptor generation for better caching

  ### ⚙️ Treeshakable Configuration System

  Replaced Webpack `DefinePlugin`-based `import.meta.graphCommerce` with a new generated configuration system:

  - **New `codegen-config-values` command** - Generates TypeScript files with precise typing
  - **Schema-driven** - Dynamically introspects Zod schemas to determine all available properties
  - **Fully treeshakable** - Unused config values are eliminated from the bundle
  - **Type-safe** - Uses `Get<GraphCommerceConfig, 'path'>` for nested property access
  - **Separate files for nested objects** - Optimal treeshaking for complex configurations

  ### 🔧 withGraphCommerce Changes

  - **Removed** `InterceptorPlugin` - No longer needed with file-based interception
  - **Removed** `DefinePlugin` for `import.meta.graphCommerce` - Replaced with generated config
  - **Removed** `@mui/*` alias rewrites - No longer required
  - **Added** Turbopack loader rules for `.yaml`, `.yml`, and `.po` files
  - **Added** `serverExternalPackages` for all `@whatwg-node/*` packages
  - **Added** `optimizePackageImports` for better bundle optimization
  - **Added** `images.qualities: [52, 75]` for Next.js image optimization

  ### 📦 Lingui Configuration

  - **Renamed** `lingui.config.js` → `lingui.config.ts` with TypeScript support
  - **Updated** `@graphcommerce/lingui-next/config` to TypeScript with proper exports
  - **Simplified** formatter options

  ### ⚛️ React 19 & Next.js 16 Compatibility

  - Updated `RefObject<T>` types for React 19 (now includes `null` by default)
  - Replaced deprecated `React.VFC` with `React.FC`
  - Fixed `useRef` calls to require explicit initial values
  - Updated `MutableRefObject` usage in `framer-scroller`

  ### 📋 ESLint 9 Flat Config

  - Migrated from legacy `.eslintrc` to new flat config format (`eslint.config.mjs`)
  - Updated `@typescript-eslint/*` packages to v8
  - Fixed AST selector for `SxProps` rule (`typeParameters` → `typeArguments`)

  ### 🔄 Apollo Client

  - Fixed deprecated `name` option → `clientAwareness: { name: 'ssr' }`
  - Updated error handling types to accept `ApolloError | null | undefined`

  ### ⚠️ Breaking Changes

  - **Node.js 24.x not supported** - Restricted to `>=20 <24.0.0` due to [nodejs/undici#4290](https://github.com/nodejs/undici/issues/4290)
  - **Interceptor files changed** - Original components now at `.original.tsx`
  - **Config access changed** - Use generated config values instead of `import.meta.graphCommerce`
  - **ESLint config format** - Must use flat config (`eslint.config.mjs`)
  - **Lingui config** - Rename `lingui.config.js` to `lingui.config.ts`

  ### 🗑️ Removed

  - `InterceptorPlugin` webpack plugin
  - `configToImportMeta` utility
  - Webpack `DefinePlugin` usage for config
  - `@mui/*` modern alias rewrites
  - Debug plugins (`CircularDependencyPlugin`, `DuplicatesPlugin`) ([@paales](https://github.com/paales))

- [#2565](https://github.com/graphcommerce-org/graphcommerce/pull/2565) [`c96dfcd`](https://github.com/graphcommerce-org/graphcommerce/commit/c96dfcdca981baca387c270ad9e2b9515cdd00cc) - Updated to Apollo Client 4 ([@paales](https://github.com/paales))

### Patch Changes

- [#2537](https://github.com/graphcommerce-org/graphcommerce/pull/2537) [`6e2714c`](https://github.com/graphcommerce-org/graphcommerce/commit/6e2714ccae22b806792891928a7ec9a14c272e66) - Solve issue where cached data was stale ([@paales](https://github.com/paales))

- [#2487](https://github.com/graphcommerce-org/graphcommerce/pull/2487) [`cf9eafb`](https://github.com/graphcommerce-org/graphcommerce/commit/cf9eafb9d71991852510f632c692679810b9e76f) - Prepare the RichTex for embed and code-block ([@paales](https://github.com/paales))

- [#2487](https://github.com/graphcommerce-org/graphcommerce/pull/2487) [`2085f0b`](https://github.com/graphcommerce-org/graphcommerce/commit/2085f0b30dfadd9ab589fde962f59e87b3f30b34) - Forward `<Asset unoptimized />` component to `<Image />` ([@paales](https://github.com/paales))

## 9.0.1

### Patch Changes

- [#2461](https://github.com/graphcommerce-org/graphcommerce/pull/2461) [`838fe30`](https://github.com/graphcommerce-org/graphcommerce/commit/838fe30a649f8feedbd2a9333430e724b0ebd67f) - Solve issue where the preview mode wouldn't initialize if the hygraphLocales weren't defined ([@paales](https://github.com/paales))

- [#2461](https://github.com/graphcommerce-org/graphcommerce/pull/2461) [`68f2861`](https://github.com/graphcommerce-org/graphcommerce/commit/68f28616fd33aa64cb555e8cf9bf64954ea92383) - Support for new asset system of Hygraph ([@paales](https://github.com/paales))

## 9.0.0

### Minor Changes

- [#2223](https://github.com/graphcommerce-org/graphcommerce/pull/2223) [`0ccec63`](https://github.com/graphcommerce-org/graphcommerce/commit/0ccec630825d5fad398366beae90b3c90b2f84b8) - Added separate sitemap for Hygraph pages ([@bramvanderholst](https://github.com/bramvanderholst))

### Patch Changes

- [#2421](https://github.com/graphcommerce-org/graphcommerce/pull/2421) [`f71b4e2`](https://github.com/graphcommerce-org/graphcommerce/commit/f71b4e2d13e54dd311eb1465a49df41703b6fef5) - Renamed from `@graphcommerce/graphcms-ui` to `@graphcommerce/hygraph-ui`. ([@paales](https://github.com/paales))
