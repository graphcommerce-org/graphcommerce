import { Box, type SxProps, type Theme } from '@mui/material'
import { forwardRef } from 'react'
import type { UseIntlNumberFormatOptions } from './useIntlNumberFormat'
import { useIntlNumberFormat } from './useIntlNumberFormat'

export type NumberFormatValue = number | bigint | Intl.StringNumericLiteral

export type NumberFormatProps = UseIntlNumberFormatOptions & {
  value: NumberFormatValue
  sx?: SxProps<Theme>
}

/** @public */
export const NumberFormat = forwardRef<HTMLSpanElement, NumberFormatProps>((props, ref) => {
  const { value, sx, ...options } = props
  const formatter = useIntlNumberFormat(options)

  return (
    <Box
      component='span'
      className='NumberFormat'
      // Skip browser translation: a translated price keeps showing its old value after a change.
      translate='no'
      suppressHydrationWarning
      ref={ref}
      sx={sx}
    >
      {formatter.formatToParts(value).map((part, i) => (
        // eslint-disable-next-line react/no-array-index-key
        <span className={part.type} key={i} suppressHydrationWarning>
          {part.value}
        </span>
      ))}
    </Box>
  )
})
