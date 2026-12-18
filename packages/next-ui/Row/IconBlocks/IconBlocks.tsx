import { sxx } from '@graphcommerce/next-ui'
import type { SxProps, Theme } from '@mui/material'
import { Box } from '@mui/material'
import type React from 'react'
import { extendableComponent } from '../../Styles'
import { responsiveVal } from '../../Styles/responsiveVal'
import { Row } from '../Row'

export type IconBlocksProps = {
  title: string
  children: React.ReactNode
  sx?: SxProps<Theme>
} & Omit<React.HTMLAttributes<HTMLDivElement>, 'title' | 'children'>

const compName = 'IconBlocks'
const parts = ['container', 'title', 'optionsWrapper', 'block', 'wrapper'] as const
const { classes } = extendableComponent(compName, parts)

export function IconBlocks(props: IconBlocksProps) {
  const { title, children, sx = [], ...rest } = props

  return (
    <Row maxWidth='md' className={classes.container} sx={sxx({ maxWidth: 820 }, sx)} {...rest}>
      <Box className={classes.wrapper} sx={(theme) => ({ paddingTop: `${theme.spacings.lg}` })}>
        <Box
          className={classes.title}
          sx={(theme) => ({ typography: 'h5', marginBottom: `${theme.spacings.md}` })}
        >
          {title}
        </Box>
        <Box
          className={classes.optionsWrapper}
          sx={(theme) => ({
            display: 'grid',
            gridTemplateColumns: `repeat(auto-fill, minmax(${responsiveVal(150, 280)}, 1fr))`,
            gap: `${theme.spacings.sm}`,
          })}
        >
          {children}
        </Box>
      </Box>
    </Row>
  )
}
