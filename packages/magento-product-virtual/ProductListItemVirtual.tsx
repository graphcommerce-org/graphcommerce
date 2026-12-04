import type { ProductListItemProps } from '@graphcommerce/magento-product'
import { ProductListItem } from '@graphcommerce/magento-product'
import type { ProductListItemVirtualFragment } from './ProductListItemVirtual.gql'

export type ProductListItemVirtualProps = ProductListItemVirtualFragment & ProductListItemProps

export function ProductListItemVirtual(props: ProductListItemVirtualProps) {
  return <ProductListItem {...props} />
}
