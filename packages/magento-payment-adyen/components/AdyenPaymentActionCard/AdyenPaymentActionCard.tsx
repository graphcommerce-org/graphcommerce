import { Image } from '@graphcommerce/image'
import type { PaymentMethodActionCardProps } from '@graphcommerce/magento-cart-payment-method'
import { ActionCard, sxx } from '@graphcommerce/next-ui'
import { useAdyenPaymentMethod } from '../../hooks/useAdyenPaymentMethod'

export function AdyenPaymentActionCard(props: PaymentMethodActionCardProps) {
  const { child, sx } = props

  const icon = useAdyenPaymentMethod(child)?.icon

  return (
    <ActionCard
      {...props}
      // The checkout gives each icon a square box. An Adyen icon is wider than its height.
      sx={sxx(sx, { '& .ActionCard-image img': { width: 'auto' } })}
      image={
        !!icon?.url &&
        !!icon?.width &&
        !!icon?.height && (
          <Image
            layout='fixed'
            width={icon.width}
            height={icon.height}
            unoptimized
            src={icon.url}
          />
        )
      }
    />
  )
}
