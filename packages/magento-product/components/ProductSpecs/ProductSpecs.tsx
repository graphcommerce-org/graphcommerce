import {
  extendableComponent,
  responsiveVal,
  Row,
  SectionContainer,
  sxx,
} from '@graphcommerce/next-ui'
import type { SxProps, Theme } from '@mui/material'
import { Box } from '@mui/material'
import type { ProductSpecsFragment } from './ProductSpecs.gql'
import { ProductSpecsAggregations } from './ProductSpecsAggregations'
import { ProductSpecsCustomAttributes } from './ProductSpecsCustomAttributes'

export type ProductSpecsProps = ProductSpecsFragment & {
  title?: string
  sx?: SxProps<Theme>
  children?: React.ReactNode
  /** Rows in the specs list before the attributes: an `li` with a label and a value per row. */
  before?: React.ReactNode
  /** Rows in the specs list after the attributes: an `li` with a label and a value per row. */
  after?: React.ReactNode
}

const name = 'ProductSpecs'
const parts = ['root', 'specs', 'options'] as const
const { classes } = extendableComponent(name, parts)

export function ProductSpecs(props: ProductSpecsProps) {
  const { aggregations, items, title, children, before, after, sx = [] } = props
  const filter = ['price', 'category_id', 'size', 'new', 'sale', 'color']
  const specs = aggregations?.filter(
    (attr) => !filter.includes(attr?.attribute_code ?? '') && attr?.options?.[0]?.label !== '0',
  )

  if (specs?.length === 0) return null

  return (
    <Row className={classes.root} sx={sxx({ typography: 'subtitle1' }, sx)}>
      <SectionContainer
        labelLeft={title}
        sx={(theme) => ({ '& .SectionHeader-root': { marginBottom: theme.spacings.md } })}
      >
        <Box
          component='ul'
          className={classes.specs}
          sx={(theme) => ({
            display: 'grid',
            justifyContent: 'start',
            margin: 0,
            padding: 0,
            gap: theme.spacings.xs,
            '& > *': {
              display: 'grid',
              gridTemplateColumns: `minmax(${responsiveVal(150, 200)}, 1fr) 1fr`,
              gap: theme.spacings.xs,
            },
          })}
        >
          {before}
          {aggregations && <ProductSpecsAggregations aggregations={aggregations} />}
          {items && <ProductSpecsCustomAttributes items={items} />}
          {after}
        </Box>
        {children}
      </SectionContainer>
    </Row>
  )
}
