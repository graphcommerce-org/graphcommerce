import type { MoneyFragment } from '@graphcommerce/magento-store'
import { magentoVersion } from '@graphcommerce/next-config/config'
import { filterNonNullableKeys } from '@graphcommerce/next-ui'
import type { ProductPagePriceFragment } from './ProductPagePrice.gql'

export function getProductTierPrice(
  price: Pick<ProductPagePriceFragment, 'price_tiers'>,
  quantity: number,
): MoneyFragment | undefined | null {
  const { price_tiers } = price
  let result: MoneyFragment | undefined | null

  filterNonNullableKeys(price_tiers, ['quantity', 'final_price'])?.forEach((priceTier) => {
    if (quantity >= priceTier.quantity)
      result = {
        value:
          (priceTier.final_price.value ?? 0) / (magentoVersion === 247 ? priceTier.quantity : 1),
        currency: priceTier.final_price.currency,
      }
  })

  return result
}
