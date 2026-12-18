import { sxx } from '@graphcommerce/next-ui'
import type { TypographyProps } from '@mui/material'
import { Box, Typography } from '@mui/material'
import type React from 'react'
import { extendableComponent } from '../Styles'

export type DividedLinksProps = {
  icon?: React.ReactNode
} & Pick<TypographyProps, 'color' | 'sx'>

const name = 'Separator'
const parts = ['root'] as const
const { classes } = extendableComponent(name, parts)

export function Separator(props: DividedLinksProps) {
  const { color, icon, sx = [] } = props

  return (
    <Box
      className={classes.root}
      sx={sxx(
        (theme) => ({
          display: 'inline',
          padding: `0 ${theme.spacings.xxs} 0 ${theme.spacings.xxs}`,
        }),
        sx,
      )}
    >
      {icon ?? (
        <Typography component='span' variant='body1' color={color}>
          |
        </Typography>
      )}
    </Box>
  )
}
