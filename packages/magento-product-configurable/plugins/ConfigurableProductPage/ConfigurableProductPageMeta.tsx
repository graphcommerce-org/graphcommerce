import { mergeDeep } from '@graphcommerce/graphql'
import type { ProductPageMetaProps } from '@graphcommerce/magento-product'
import { productLink, type AddToCartItemSelector } from '@graphcommerce/magento-product'
import type { PluginConfig, PluginProps } from '@graphcommerce/next-config'
import { useRouter } from 'next/router'
import { useEffect } from 'react'
import { useConfigurableSelectedVariant } from '../../hooks'

export const config: PluginConfig = {
  type: 'component',
  module: '@graphcommerce/magento-product',
  ifConfig: 'configurableVariantValues.url',
}

export function ProductPageMeta(props: PluginProps<ProductPageMetaProps> & AddToCartItemSelector) {
  const { Prev, product, index, ...rest } = props
  const { replace, asPath } = useRouter()

  const variant = useConfigurableSelectedVariant({ ...product, index })

  const isValidVariant = (variant?.url_rewrites ?? []).length > 0 && variant?.url_key
  const targetUrl = isValidVariant ? productLink(variant) : productLink(product)

  useEffect(() => {
    if (product.__typename !== 'ConfigurableProduct') return
    // Filter asPath with #, for zoomed gallery
    // Note for future use: This might be a dangerous way to
    // navigate to simple products, since it will trigger on every
    // navigation action on the product page.
    const [path, search] = asPath.split('#')[0].split('?')
    if (targetUrl !== path) {
      // eslint-disable-next-line @typescript-eslint/no-floating-promises
      replace(search ? `${targetUrl}?${search}` : targetUrl, undefined, {
        scroll: false,
        shallow: true,
      })
    }
  }, [asPath, replace, targetUrl])

  if (product.__typename !== 'ConfigurableProduct') {
    return <Prev product={product} {...rest} />
  }

  return <Prev product={variant ? mergeDeep(product, variant) : product} {...rest} />
}
