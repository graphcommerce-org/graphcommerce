import type { ApolloClient } from '@graphcommerce/graphql'
import type { AddProductsToCartFormProps } from '@graphcommerce/magento-product'
import { configurableVariantForSimple } from '@graphcommerce/next-config/config'
import { filterNonNullableKeys, findByTypename, nonNullable } from '@graphcommerce/next-ui'
import { GetConfigurableOptionsSelectionDocument } from '../graphql'
import type { DefaultConfigurableOptionsSelectionFragment } from './DefaultConfigurableOptionsSelection.gql'

type BaseQuery =
  | { products?: DefaultConfigurableOptionsSelectionFragment | null | undefined }
  | null
  | undefined

/**
 * Render the configurable product page on a simple product URL with the simple product variant
 * selected.
 *
 * This method writes the GetConfigurableOptionsSelection query result to the Apollo cache and sets
 * the defaultValues for the `<AddProductsToCartForm defaultValues={{}}/>`.
 *
 * - If a simple URL is requested, but a configurable product is also given, this means that the
 *   simple is part of the configurable product.
 * - If that is the case, we render the configurable product page with the simple product variant
 *   selected by filling in `selectedOptions` and passing it as `defaultValues `. We also
 *   prepopulating the result of `GetConfigurableOptionsSelection` query.
 */
export async function defaultConfigurableOptionsSelection<Q extends BaseQuery = BaseQuery>(
  urlKey: string,
  client: ApolloClient,
  query: Q,
): Promise<Q & Pick<AddProductsToCartFormProps, 'defaultValues'>> {
  const simple = query?.products?.items?.find((p) => p?.url_key === urlKey)
  const configurable = findByTypename(query?.products?.items, 'ConfigurableProduct')

  if (simple?.__typename === 'SimpleProduct' && !configurableVariantForSimple) {
    const product = query?.products?.items?.find((p) => p?.url_key === urlKey)
    return { ...query, products: { ...query?.products, items: [product] }, defaultValues: {} }
  }

  // Check if the requested product actually is a simple product
  if (!configurable?.url_key) return { ...query, defaultValues: {} }

  // Find the requested simple product on the configurable variants and get the attributes.
  const attributes = configurable?.variants?.find(
    (v) => v?.product?.uid === simple?.uid,
  )?.attributes

  // Each uid has the index of its field in ConfigurableProductOptions
  const selectedOptions = filterNonNullableKeys(configurable.configurable_options, [
    'attribute_code',
    'label',
    'values',
  ])
    .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
    .map((option) => attributes?.find((a) => a?.code === option.attribute_code)?.uid)
    .filter(nonNullable)

  /**
   * We're using writeQuery to the Apollo Client cache, to to avoid a second request to the GraphQL
   * API. However, this is resulting in somewhat brittle code, because when the
   * GetConfigurableOptionsSelectionDocument query is modified, this code can break.
   *
   * Even if this code won't break the frontend will throw an hydration error if addtional fields
   * need to be requested.
   *
   * The code below by default does the exact same thing as:
   *
   * ```ts
   * await client.query({
   *   query: GetConfigurableOptionsSelectionDocument,
   *   variables: { urlKey: configurable.url_key, selectedOptions },
   * })
   * ```
   */
  await client.query({
    query: GetConfigurableOptionsSelectionDocument,
    variables: { urlKey: configurable.url_key, selectedOptions },
  })

  return {
    ...query,
    products: {
      ...query?.products,
      items: [{ ...configurable, url_key: simple?.url_key }],
    },
    defaultValues: { cartItems: [{ selected_options: selectedOptions }] },
  }
}
