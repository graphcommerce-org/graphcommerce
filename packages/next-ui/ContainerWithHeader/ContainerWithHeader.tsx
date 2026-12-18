import { Box, Typography } from '@mui/material'
import type React from 'react'
import type { ContainerSizingProps } from '../Container/Container'
import { Row } from '../Row/Row'
import { extendableComponent } from '../Styles'

const { selectors, classes } = extendableComponent('ContainerWithHeader', [
  'root',
  'head',
  'title',
  'right',
] as const)

export type ContainerWithHeaderProps = ContainerSizingProps & {
  title: string
  rightArea: React.ReactNode
}

export function ContainerWithHeader(props: ContainerWithHeaderProps) {
  const { title, rightArea, children, ...containerProps } = props

  return (
    <Row {...containerProps} className={classes.root}>
      <Box
        className={classes.head}
        sx={(theme) => ({
          display: 'grid',
          justifyContent: 'space-between',
          gridTemplateColumns: 'auto auto',
          alignItems: 'end',
          marginBottom: theme.spacings.md,
        })}
      >
        <Typography
          variant='h5'
          component='h2'
          className={classes.title}
          sx={{ lineHeight: 1, textTransform: 'uppercase' }}
        >
          {title}
        </Typography>
        <Typography component='div' variant='subtitle1' className={classes.right}>
          {rightArea}
        </Typography>
      </Box>
      {children}
    </Row>
  )
}

ContainerWithHeader.selectors = selectors
