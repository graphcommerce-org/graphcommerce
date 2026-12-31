import type { ClearCartProps } from '@graphcommerce/magento-cart-items'
import type { PluginConfig, PluginProps } from '@graphcommerce/next-config'
import { nonNullable } from '@graphcommerce/next-ui'
import { useSendEvent } from '../hooks/useSendEvent'
import { cartItemToDatalayerItem } from '../mapping/cartItemToDatalayerItem/cartItemToDatalayerItem'
import { datalayerItemsToCurrencyValue } from '../mapping/datalayerItemsToCurrencyValue/datalayerItemsToCurrencyValue'

export const config: PluginConfig = {
  module: '@graphcommerce/magento-cart-items',
  type: 'component',
}

export function ClearCart(props: PluginProps<ClearCartProps>) {
  const { Prev, cart, onComplete, ...rest } = props

  const sendEvent = useSendEvent()
  return (
    <Prev
      {...rest}
      cart={cart}
      onComplete={(result, variables, form) => {
        if (!result.errors && !result.data?.clearCart?.errors?.length) {
          const items = cart?.items?.filter(nonNullable).map(cartItemToDatalayerItem) ?? []
          sendEvent('remove_from_cart', { ...datalayerItemsToCurrencyValue(items), items })
        }
        return onComplete?.(result, variables, form)
      }}
    />
  )
}
