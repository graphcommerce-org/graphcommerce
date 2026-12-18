import type React from 'react'
import type { ContainerSizingProps } from '../../Container/Container'
import { Row } from '../Row'

export type QuoteProps = {
  children: React.ReactNode
} & ContainerSizingProps

export function Quote(props: QuoteProps) {
  const { children, ...containerProps } = props

  return <Row {...containerProps}>{children}</Row>
}
