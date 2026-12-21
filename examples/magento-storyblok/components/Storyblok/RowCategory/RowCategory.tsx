import { Image } from '@graphcommerce/image'
import {
  filterNonNullableKeys,
  responsiveVal,
  Row,
  VariantImageLabelSwiper,
} from '@graphcommerce/next-ui'
import { storyblokEditable } from '@graphcommerce/storyblok-ui'
import { Box, ButtonBase, Typography } from '@mui/material'
import type { CategoryPageQuery } from '../../../graphql/CategoryPage.gql'
import type { StoryblokRowCategory as RowCategoryBlok } from '../types'

type Category = NonNullable<NonNullable<CategoryPageQuery['categories']>['items']>[number]

export type RowCategoryProps = {
  blok: RowCategoryBlok
  /** The category page passes the children of its category via the `renderer` of `RowRenderer`. */
  categories?: NonNullable<Category>['children']
}

export function RowCategory({ blok, categories }: RowCategoryProps) {
  const size = responsiveVal(120, 200)
  const links = filterNonNullableKeys(categories, ['url_path', 'name']).map((category) => (
    <ButtonBase
      key={category.uid}
      href={`/${category.url_path}`}
      sx={(theme) => ({
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'stretch',
        justifyContent: 'start',
        textAlign: 'center',
        rowGap: theme.spacings.xs,
        width: size,
      })}
    >
      <Box
        sx={(theme) => ({
          aspectRatio: '1 / 1',
          borderRadius: 3,
          overflow: 'hidden',
          background: theme.vars.palette.action.hover,
          '& img': { display: 'block', width: '100%', height: '100%', objectFit: 'cover' },
        })}
      >
        {category.image && (
          <Image src={category.image} width={400} height={400} alt='' sizes={size} />
        )}
      </Box>
      <Typography variant='h6' component='h3'>
        {category.name}
      </Typography>
    </ButtonBase>
  ))

  if (!links.length) return null

  if ((blok.variant as unknown as string) === 'Grid')
    return (
      <Row {...storyblokEditable(blok)} maxWidth={false}>
        {blok.title && (
          <Typography
            variant='h5'
            component='h2'
            sx={(theme) => ({ textTransform: 'uppercase', marginBottom: theme.spacings.md })}
          >
            {blok.title}
          </Typography>
        )}
        <Box
          sx={(theme) => ({
            display: 'grid',
            gridTemplateColumns: `repeat(auto-fill, minmax(${size}, 1fr))`,
            justifyItems: 'center',
            columnGap: theme.spacings.sm,
            rowGap: theme.spacings.md,
          })}
        >
          {links}
        </Box>
      </Row>
    )

  return (
    <div {...storyblokEditable(blok)}>
      <VariantImageLabelSwiper title={blok.title ?? ''}>{links}</VariantImageLabelSwiper>
    </div>
  )
}
