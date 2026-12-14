import { Money } from '@graphcommerce/magento-store'
import { magentoVersion } from '@graphcommerce/next-config/config'
import { breakpointVal, extendableComponent, sxx } from '@graphcommerce/next-ui'
import { Trans } from '@lingui/react/macro'
import type { SxProps, Theme } from '@mui/material'
import { Box, Divider } from '@mui/material'
import { useCartQuery, useDisplayInclTax } from '../../hooks'
import { GetCartTotalsDocument } from './GetCartTotals.gql'

export type CartTotalsProps = OwnerProps & {
  sx?: SxProps<Theme>
  additionalSubtotals?: React.ReactNode
  additionalTotals?: React.ReactNode
  readOnly?: boolean
}

type OwnerProps = { containerMargin?: boolean }
const name = 'CartTotals'
const parts = [
  'root',
  'costsDivider',
  'costsRow',
  'costsGrandTotal',
  'costsDiscountSub',
  'costsTax',
  'money',
] as const

export const extendableCartTotals = extendableComponent<OwnerProps, typeof name, typeof parts>(
  name,
  parts,
)
const { withState } = extendableCartTotals

/**
 * ⚠️ WARNING: The current CartTotals rely heavily on how Magento is configured. It kinda works for
 * the demo, but we need additional fields from the API to get this working as expected:
 *
 * @see https://github.com/magento/magento2/issues/33848
 */
export function CartTotals(props: CartTotalsProps) {
  const { data } = useCartQuery(GetCartTotalsDocument)
  const { containerMargin, additionalSubtotals, additionalTotals, sx = [] } = props

  const classes = withState({ containerMargin })
  const inclTax = useDisplayInclTax()

  if (!data?.cart) return null

  const { shipping_addresses, prices } = data.cart
  const shippingMethod = shipping_addresses?.[0]?.selected_shipping_method

  const shippingMethodPrices =
    magentoVersion >= 246
      ? shippingMethod
      : shipping_addresses?.[0]?.available_shipping_methods?.find(
          (avail) =>
            (shippingMethod?.amount?.value ?? 0) > 0 &&
            avail?.carrier_code === shippingMethod?.carrier_code &&
            avail?.method_code === shippingMethod?.method_code,
        )

  // subtotal_with_discount_excluding_tax subtracts the item discounts without tax and the shipping
  // discounts as Magento sends them. The ratio of the item discounts also applies to the shipping.
  const sumDiscounts = (shipping: boolean) =>
    (prices?.discounts ?? [])
      .filter((d) => (d?.applied_to === 'SHIPPING') === shipping)
      .reduce((sum, d) => sum + (d?.amount.value ?? 0), 0)
  const itemDiscount = sumDiscounts(false)
  const subtotal = prices?.subtotal_excluding_tax?.value
  const subtotalWithDiscount = prices?.subtotal_with_discount_excluding_tax?.value
  const discountRatio =
    inclTax || !itemDiscount || subtotal == null || subtotalWithDiscount == null
      ? 1
      : (subtotal - subtotalWithDiscount - sumDiscounts(true)) / itemDiscount

  return (
    <Box
      className={classes.root}
      sx={sxx(
        (theme) => ({
          ...breakpointVal(
            'borderRadius',
            theme.shape.borderRadius * 3,
            theme.shape.borderRadius * 5,
            theme.breakpoints.values,
          ),
          background: theme.vars.palette.background.default,
          ...theme.applyStyles('dark', {
            background: theme.lighten(theme.vars.palette.background.default, 0.15),
          }),
          padding: `${theme.spacings.xs} ${theme.spacings.sm}`,
          '&.containerMargin': {
            marginTop: theme.spacings.md,
            px: theme.spacings.xs,
          },
        }),
        sx,
      )}
      key='total-costs'
    >
      {prices?.subtotal_including_tax && (
        <Box
          className={classes.costsRow}
          key='subtotal'
          sx={{ display: 'flex', justifyContent: 'space-between' }}
        >
          <Box>
            <Trans>Products</Trans>
          </Box>
          <Box className={classes.money} sx={{ whiteSpace: 'nowrap' }}>
            <Money {...(inclTax ? prices.subtotal_including_tax : prices.subtotal_excluding_tax)} />
          </Box>
        </Box>
      )}

      {prices?.discounts?.map((discount) => {
        const value = (discount?.amount.value ?? 0) * discountRatio * -1

        return (
          <Box
            key={discount?.label}
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
            }}
          >
            <Box>{discount?.label}</Box>
            <Box className={classes.money} sx={{ whiteSpace: 'nowrap' }}>
              {discount?.amount && <Money {...discount.amount} value={value} />}
            </Box>
          </Box>
        )
      })}

      {shippingMethod && (
        <Box
          className={classes.costsRow}
          key='shippingMethod'
          sx={{ display: 'flex', justifyContent: 'space-between' }}
        >
          <Box>
            <Trans>
              Shipping ({shippingMethod.carrier_title} {shippingMethod.method_title})
            </Trans>
          </Box>
          <Box className={classes.money} sx={{ whiteSpace: 'nowrap' }}>
            <Money
              {...(inclTax
                ? shippingMethodPrices?.price_incl_tax
                : shippingMethodPrices?.price_excl_tax)}
            />
          </Box>
        </Box>
      )}

      {!inclTax &&
        prices?.applied_taxes?.map((tax) => (
          <Box
            className={classes.costsRow}
            key={`excl${tax?.label}`}
            sx={{ display: 'flex', justifyContent: 'space-between' }}
          >
            <Box>{tax?.label}</Box>
            <Box className={classes.money} sx={{ whiteSpace: 'nowrap' }}>
              <Money {...tax?.amount} />
            </Box>
          </Box>
        ))}

      {additionalSubtotals}

      <Box key='divider'>
        <Divider className={classes.costsDivider} sx={{ margin: '1em 0' }} />
      </Box>

      {prices?.grand_total && (
        <Box
          className={`${classes.costsRow} ${classes.costsGrandTotal}`}
          key='grand_total'
          sx={(theme) => ({
            display: 'flex',
            justifyContent: 'space-between',
            color: theme.vars.palette.primary.main,
          })}
        >
          <Box>
            <Trans>Grand total</Trans>
          </Box>
          <Box className={classes.money} sx={{ whiteSpace: 'nowrap' }}>
            <Money {...prices.grand_total} />
          </Box>
        </Box>
      )}

      {inclTax &&
        prices?.applied_taxes?.map((tax) => (
          <Box
            className={`${classes.costsRow} ${classes.costsTax}`}
            key={`incl${tax?.label}`}
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              color: 'text.disabled',
              paddingTop: 0,
            }}
          >
            <Box>
              <Trans>Including {tax?.label}</Trans>
            </Box>
            <Box className={classes.money} sx={{ whiteSpace: 'nowrap' }}>
              <Money {...tax?.amount} />
            </Box>
          </Box>
        ))}

      {additionalTotals}
    </Box>
  )
}
