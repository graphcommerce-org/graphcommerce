import { sxx } from '@graphcommerce/next-ui'
import { Box } from '@mui/material'
import type React from 'react'
import type { ContainerSizingProps } from '../../Container/Container'
import { extendableComponent } from '../../Styles'
import { Row } from '../Row'

export type ColumnTwoProps = Omit<ContainerSizingProps, 'children'> & {
  colOneContent: React.ReactNode
  colTwoContent: React.ReactNode
}

const compName = 'ColumnTwo'
const parts = ['root', 'colOne', 'colTwo'] as const
const { classes } = extendableComponent(compName, parts)

export function ColumnTwo(props: ColumnTwoProps) {
  const { colOneContent, colTwoContent, sx = [], ...containerProps } = props

  return (
    <Row
      maxWidth='lg'
      {...containerProps}
      className={classes.root}
      sx={sxx(
        (theme) => ({
          gridColumnGap: theme.spacings.md,
          gridRowGap: theme.spacings.lg,
          display: 'grid',
          gridTemplateColumns: '1fr',
          gridTemplateAreas: '"one" "two"',
          [theme.breakpoints.up('sm')]: {
            gridTemplateColumns: '1fr 1fr',
            gridTemplateAreas: '"one two"',
          },
        }),
        sx,
      )}
    >
      <Box
        className={classes.colOne}
        sx={{
          gridArea: 'one',
        }}
      >
        {colOneContent}
      </Box>
      <Box
        className={classes.colTwo}
        sx={{
          gridArea: 'two',
        }}
      >
        {colTwoContent}
      </Box>
    </Row>
  )
}
