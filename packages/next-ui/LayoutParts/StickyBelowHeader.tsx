import { sxx } from '@graphcommerce/next-ui'
import type { ContainerProps, SxProps, Theme } from '@mui/material'
import { Container } from '@mui/material'
import type React from 'react'
import { extendableComponent } from '../Styles'
import { useFabSize } from '../Theme'

export type StickyBelowHeaderProps = ContainerProps & {
  children: React.ReactNode
  sx?: SxProps<Theme>
}

const { classes } = extendableComponent('StickyBelowHeader', ['root'])

/** - Makes the children sticky to the parent container */
export function StickyBelowHeader(props: StickyBelowHeaderProps) {
  const { sx = [] } = props
  const fabSize = useFabSize('responsive')
  return (
    <Container
      className={classes.root}
      maxWidth={false}
      {...props}
      sx={sxx(
        (theme) => ({
          position: 'sticky',
          top: {
            xs: theme.appShell.headerHeightSm,
            md: `calc(${theme.appShell.headerHeightMd} / 2 - ${fabSize} / 2) !important`,
          },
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
