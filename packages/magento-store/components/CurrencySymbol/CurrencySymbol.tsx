import { useQuery } from '@graphcommerce/graphql'
import {
  CurrencySymbol as CurrencySymbolBase,
  type CurrencySymbolProps,
} from '@graphcommerce/next-ui'
import { StoreConfigDocument } from '../../graphql'

export function CurrencySymbol(props: CurrencySymbolProps) {
  const { currency } = props
  const baseCurrencyCode =
    useQuery(StoreConfigDocument).data?.storeConfig?.default_display_currency_code
  const currencyCode = currency || baseCurrencyCode
  if (!currencyCode) return null

  return <CurrencySymbolBase {...props} currency={currencyCode} />
}
