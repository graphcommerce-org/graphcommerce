import { useApolloClient } from '@graphcommerce/graphql'
import type {
  AddToCartItemSelector,
  ProductPageMetaFragment,
  ProductPageMetaProps,
} from '@graphcommerce/magento-product'
import { useConfigurableSelectedVariant } from '@graphcommerce/magento-product-configurable/hooks'
import type { PluginConfig, PluginProps } from '@graphcommerce/next-config'
import {
  configurableVariantForSimple,
  recentlyViewedProducts,
} from '@graphcommerce/next-config/config'
import { useEventCallback } from '@mui/material'
import { useRouter } from 'next/router'
import { useEffect } from 'react'
import { RecentlyViewedProductsDocument } from '../graphql/RecentlyViewedProducts.gql'

export const config: PluginConfig = {
  type: 'component',
  module: '@graphcommerce/magento-product',
  ifConfig: 'recentlyViewedProducts.enabled',
}

function ViewHandling(props: { product: ProductPageMetaFragment }) {
  const { product } = props
  const client = useApolloClient()
  const variant = useConfigurableSelectedVariant({ ...product, index: 0 })
  const { events } = useRouter()

  const registerView = useEventCallback(async () => {
    await client.query({ query: RecentlyViewedProductsDocument })
    // On the first page load the persisted cache is restored while the query above is pending. Read
    // the list after that, otherwise we would overwrite the stored products.
    const recentlyViewed = client.readQuery({ query: RecentlyViewedProductsDocument })
    const skus = recentlyViewed?.recentlyViewedProducts?.items ?? []

    const isValidVariant =
      (variant?.url_rewrites ?? []).length > 0 && variant?.url_key && configurableVariantForSimple

    const parentSku = product.sku || ''
    const sku = (isValidVariant ? variant.sku : product.sku) || ''

    const parentSkuAlreadySet = skus.some(
      (p) => p.sku === product.sku || p.parentSku === product.sku,
    )
    const skuAlreadySet = skus.some((p) => p.sku === sku)
    // The last viewed product is the first item of the array
    const skuIsLastViewed = skus.length === 0 || skus[0].sku === sku

    if (skuAlreadySet && skuIsLastViewed) return

    // If SKU already exists in recently viewed products, remove it, so we can re-add it as the first item of the array
    const viewedSkus = [
      ...(skuIsLastViewed || parentSkuAlreadySet
        ? skus.filter((p) => p.sku !== parentSku && p.parentSku !== parentSku)
        : skus),
    ]

    // Limit array
    const items = [
      { __typename: 'RecentlyViewedProduct' as const, parentSku, sku },
      ...viewedSkus,
    ].splice(0, recentlyViewedProducts?.maxCount || 10)

    client.writeQuery({
      query: RecentlyViewedProductsDocument,
      broadcast: true,
      data: { recentlyViewedProducts: { __typename: 'RecentlyViewedProducts', items } },
    })
  })

  // Register the product when the page opens, the customer might close the window or reload the page
  useEffect(() => {
    registerView()
  }, [product.sku, registerView])

  // Register again when leaving the page, the customer might have selected a variant
  useEffect(() => {
    events.on('routeChangeStart', registerView)
    return () => events.off('routeChangeStart', registerView)
  }, [events, registerView])

  return null
}

export function ProductPageMeta(props: PluginProps<ProductPageMetaProps> & AddToCartItemSelector) {
  const { Prev, product } = props

  return (
    <>
      <ViewHandling product={product} />
      <Prev {...props} />
    </>
  )
}
