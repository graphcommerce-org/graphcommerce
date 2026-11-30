import { sxx } from '@graphcommerce/next-ui'
import type { SxProps, Theme } from '@mui/material'
import { Container } from '@mui/material'
import type React from 'react'
import { extendableComponent } from '../Styles'

export type StickyBelowHeaderProps = {
  children: React.ReactNode
  sx?: SxProps<Theme>
}

const { classes } = extendableComponent('StickyBelowHeader', ['root'])

/** - Makes the children sticky to the parent container */
export function StickyBelowHeader(props: StickyBelowHeaderProps) {
  const { sx = [] } = props
  return (
    <Container
      className={classes.root}
      maxWidth={false}
      {...props}
      sx={sxx(
        (theme) => ({
          position: 'sticky',
          top: { xs: theme.appShell.headerHeightSm, md: `${theme.page.vertical} !important` },
          zIndex: 96,
          pointerEvents: 'none',
          '& > *': {
            pointerEvents: 'auto',
          },
        }),
        sx,
      )}
    />
  )
}
