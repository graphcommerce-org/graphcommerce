import { sxx } from '@graphcommerce/next-ui'
import { Box } from '@mui/material'
import type React from 'react'
import type { ContainerSizingProps } from '../../Container/Container'
import { extendableComponent } from '../../Styles'
import { Row } from '../Row'

export type ColumnTwoWithTopProps = ContainerSizingProps & {
  top: React.ReactNode
  left: React.ReactNode
  right: React.ReactNode
}

const compName = 'ColumnTwoWithTop'
const parts = ['root', 'colOne', 'colTwo'] as const
const { classes } = extendableComponent(compName, parts)

export function ColumnTwoWithTop(props: ColumnTwoWithTopProps) {
  const { left, right, top, sx = [], ...containerProps } = props

  return (
    <Row
      maxWidth='lg'
      className={classes.root}
      sx={sxx(
        (theme) => ({
          display: 'grid',
          gap: `${theme.spacings.lg} 0`,
          gridTemplateAreas: '"top" "left" "right"',
          [theme.breakpoints.up('md')]: {
            gridTemplateAreas: '"top  ." "left right"',
            gridTemplateColumns: '1fr auto',
            gap: `${theme.spacings.sm} ${theme.spacings.xxl}`,
          },
        }),
        sx,
      )}
      {...containerProps}
    >
      <Box
        className={classes.colOne}
        sx={{
          gridArea: 'top',
        }}
      >
        {top}
      </Box>
      <Box
        className={classes.colOne}
        sx={{
          gridArea: 'left',
        }}
      >
        {left}
      </Box>
      <Box
        className={classes.colTwo}
        sx={{
          gridArea: 'right',
        }}
      >
        {right}
      </Box>
    </Row>
  )
}
