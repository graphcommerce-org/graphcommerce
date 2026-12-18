import type { ContainerProps } from '@mui/material'
import type React from 'react'
import { Row } from '../Row'

export type QuoteProps = {
  children: React.ReactNode
} & ContainerProps

export function Quote(props: QuoteProps) {
  const { children, ...containerProps } = props

  return <Row {...containerProps}>{children}</Row>
}
