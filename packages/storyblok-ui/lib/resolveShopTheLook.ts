import type { ApolloClient } from '@graphcommerce/graphql'
import { ProductListDocument, type ProductListItemsFragment } from '@graphcommerce/magento-product'
import type { SbBlokData } from '@storyblok/react'
import { findBloks } from './findBloks'

export type ShopTheLookHotspotBlok = SbBlokData & {
  component: 'shop_the_look_hotspot'
  sku?: string
  product?: NonNullable<NonNullable<ProductListItemsFragment['items']>[number]>
}

/** Mutates shop_the_look_hotspot bloks in-place, attaching the product of the `sku` field. */
export async function resolveStoryblokShopTheLook(body: SbBlokData[], staticClient: ApolloClient) {
  const hotspots = findBloks<ShopTheLookHotspotBlok>(body, 'shop_the_look_hotspot')
  const skus = [...new Set(hotspots.flatMap((hotspot) => hotspot.sku?.trim() || []))]
  if (skus.length === 0) return

  const { data } = await staticClient.query({
    query: ProductListDocument,
    variables: { onlyItems: true, filters: { sku: { in: skus } } },
  })

  for (const hotspot of hotspots) {
    const product = data?.products?.items?.find((item) => item?.sku === hotspot.sku?.trim())
    if (product) hotspot.product = product
  }
}
