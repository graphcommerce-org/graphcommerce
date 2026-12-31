import type { ActionCardItemBase } from '@graphcommerce/ecommerce-ui'
import { ActionCardListForm } from '@graphcommerce/ecommerce-ui'
import type { AddProductsToCartFields } from '@graphcommerce/magento-product/components'
import { useFormAddProductsToCart } from '@graphcommerce/magento-product/components'
import { configurableOptionDropdownAfter } from '@graphcommerce/next-config/config'
import { filterNonNullableKeys, nonNullable, SectionHeader } from '@graphcommerce/next-ui'
import { Controller, useWatch } from '@graphcommerce/react-hook-form'
import { t } from '@lingui/core/macro'
import type { SxProps, Theme } from '@mui/material'
// eslint-disable-next-line @typescript-eslint/no-restricted-imports
import { Autocomplete, Box, TextField } from '@mui/material'
import { useId } from 'react'
import type { ConfigurableOptionsFragment } from '../../graphql'
import type { UseConfigurableOptionsSelection } from '../../hooks'
import { useConfigurableOptionsForSelection } from '../../hooks'
import type {
  ConfigurableOptionValue,
  ConfigurableOptionValueFragment,
} from '../ConfigurableOptionValue'

export type ConfigurableProductOptionProps = NonNullable<
  NonNullable<ConfigurableOptionsFragment['configurable_options']>[number]
> & {
  index: number
  optionIndex: number
  optionStartLabels?: Record<string, React.ReactNode>
  optionEndLabels?: Record<string, React.ReactNode>
  sx?: SxProps<Theme>
  attribute_code: string
  render: typeof ConfigurableOptionValue
} & UseConfigurableOptionsSelection

export function ConfigurableProductOption(props: ConfigurableProductOptionProps) {
  const {
    values,

    index,
    optionIndex,
    optionStartLabels,
    optionEndLabels,
    sx,
    attribute_code,
    url_key,
    render,
    __typename,
    ...other
  } = props
  const fieldName = `cartItems.${index}.selected_options.${optionIndex}` as const
  const label = other.label ?? ''
  const id = useId()

  const { control } = useFormAddProductsToCart()

  const selectedOption = useWatch({ control, name: fieldName })

  const selectedOptions = (useWatch({ control, name: `cartItems.${index}.selected_options` }) ?? [])
    .filter(nonNullable)
    .filter(Boolean)
    // This list is sorted by the the order in which the options are displayed.
    // By slicing were only taking the previous options in consideration and not the options below the current option.
    // .slice(0, optionIndex)
    .filter((o) => o !== selectedOption)

  const { configured } = useConfigurableOptionsForSelection({
    __typename,
    url_key,
    selectedOptions,
  })

  const available =
    configured?.configurable_product_options_selection?.options_available_for_selection?.find(
      (o) => o?.attribute_code === attribute_code,
    )?.option_value_uids

  const items = filterNonNullableKeys(values, ['uid']).map((ov) => ({
    value: ov.uid,
    ...ov,
    disabled: !(!available || available.includes(ov.uid)),
  }))

  if (!values) return null

  const dropdown =
    typeof configurableOptionDropdownAfter === 'number' &&
    items.length > configurableOptionDropdownAfter &&
    items.every((item) => (item.swatch_data?.__typename ?? 'TextSwatchData') === 'TextSwatchData')
  const rules = { required: t`Please select a value for ‘${label}’` }

  return (
    <Box key={fieldName} sx={sx}>
      <SectionHeader
        labelLeft={
          <span id={`${id}-label`}>{optionStartLabels?.[attribute_code ?? ''] ?? label}</span>
        }
        labelRight={optionEndLabels?.[attribute_code ?? '']}
        sx={{ mt: 0 }}
      />
      {dropdown ? (
        <Controller
          control={control}
          name={fieldName}
          rules={rules}
          render={({ field, fieldState }) => (
            <Autocomplete
              id={id}
              fullWidth
              autoHighlight
              noOptionsText={t`No options`}
              slotProps={{ paper: { elevation: 8 } }}
              options={items}
              value={items.find((item) => item.uid === field.value) ?? null}
              onChange={(_, item) => field.onChange(item?.uid ?? null)}
              onBlur={field.onBlur}
              getOptionKey={(item) => item.uid}
              getOptionLabel={(item) => item.store_label ?? ''}
              getOptionDisabled={(item) => item.disabled}
              renderInput={(params) => (
                <TextField
                  {...params}
                  inputRef={field.ref}
                  placeholder={t`Select ${label}`}
                  error={Boolean(fieldState.error)}
                  helperText={fieldState.error?.message}
                  slotProps={{
                    htmlInput: { ...params.inputProps, 'aria-labelledby': `${id}-label` },
                  }}
                />
              )}
            />
          )}
        />
      ) : (
        <ActionCardListForm<
          ActionCardItemBase & ConfigurableOptionValueFragment,
          AddProductsToCartFields
        >
          layout='grid'
          {...other}
          name={fieldName}
          control={control}
          required
          items={items}
          render={render}
          rules={rules}
        />
      )}
    </Box>
  )
}
