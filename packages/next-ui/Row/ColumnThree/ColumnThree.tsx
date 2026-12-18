import { sxx } from '@graphcommerce/next-ui'
import { Box } from '@mui/material'
import type React from 'react'
import type { ContainerSizingProps } from '../../Container/Container'
import { extendableComponent } from '../../Styles'
import { Row } from '../Row'

const compName = 'ColumnThree'
const parts = ['root', 'colOne', 'colTwo', 'colThree'] as const
const { classes } = extendableComponent(compName, parts)

export type ColumnThreeProps = Omit<ContainerSizingProps, 'children'> & {
  colOneContent: React.ReactNode
  colTwoContent: React.ReactNode
  colThreeContent: React.ReactNode
}

export function ColumnThree(props: ColumnThreeProps) {
  const { colOneContent, colTwoContent, colThreeContent, sx = [], ...containerProps } = props

  return (
    <Row
      className={classes.root}
      {...containerProps}
      sx={sxx(
        (theme) => ({
          display: 'grid',
          gridColumnGap: theme.spacings.md,
          gridRowGap: theme.spacings.lg,
          gridTemplateColumns: '1fr',
          gridTemplateAreas: `
          "one"
          "two"
          "three"
        `,
          '& h2, & h3': {
            typography: 'h4',
            [theme.breakpoints.up('md')]: {
              marginBottom: '-25px',
            },
          },
          '& p': {
            [theme.breakpoints.up('md')]: {
              marginTop: '65px',
            },
          },
          [theme.breakpoints.up('sm')]: {
            gridTemplateColumns: '1fr 1fr',
            gridTemplateAreas: `
            "one two"
            "three three"
          `,
          },
          [theme.breakpoints.up('md')]: {
            gridTemplateColumns: '1fr 1fr 1fr',
            gridTemplateAreas: '"one two three"',
          },
        }),
        sx,
      )}
    >
      <Box className={classes.colOne} sx={{ gridArea: 'one' }}>
        {colOneContent}
      </Box>
      <Box className={classes.colTwo} sx={{ gridArea: 'two' }}>
        {colTwoContent}
      </Box>
      <Box className={classes.colThree} sx={{ gridArea: 'three' }}>
        {colThreeContent}
      </Box>
    </Row>
  )
}
