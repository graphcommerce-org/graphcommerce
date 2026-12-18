import { sxx } from '@graphcommerce/next-ui'
import type { SxProps, Theme } from '@mui/material'
import { Box, Typography } from '@mui/material'
import type React from 'react'
import { extendableComponent } from '../../Styles'
import { responsiveVal } from '../../Styles/responsiveVal'
import { Row } from '../Row'

export type ButtonLinkListProps = {
  title: string
  children: React.ReactNode
  component?: React.ElementType
  sx?: SxProps<Theme>
} & OwnerState &
  Omit<React.HTMLAttributes<HTMLDivElement>, 'title' | 'children'>

type OwnerState = { containsBigLinks: boolean }

const compName = 'ButtonLinkList'
const parts = ['root', 'links'] as const
const { withState } = extendableComponent<OwnerState, typeof compName, typeof parts>(
  compName,
  parts,
)

export function ButtonLinkList(props: ButtonLinkListProps) {
  const { title, children, component = 'span', containsBigLinks, sx = [], ...rest } = props

  const classes = withState({ containsBigLinks })

  return (
    <Row maxWidth='820px' className={classes.root} sx={sx} {...rest}>
      <Box
        sx={sxx((theme) => ({
          position: 'relative',
          '&:focus': {
            outline: 'none',
          },
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: theme.spacings.sm,
          marginBottom: theme.spacings.xxs,
          paddingBottom: theme.spacings.xxs,
          borderBottom: `1px solid ${theme.vars.palette.divider}`,
        }))}
      >
        <Typography variant='overline' color='textSecondary' component={component}>
          {title}
        </Typography>
      </Box>
      <Box
        className={classes.links}
        sx={(theme) => ({
          display: 'grid',
          columnGap: theme.spacings.sm,
          '&:not(.containsBigLinks)': {
            gridTemplateColumns: `repeat(auto-fill, minmax(${responsiveVal(210, 350)}, 1fr))`,
          },
        })}
      >
        {children}
      </Box>
    </Row>
  )
}
