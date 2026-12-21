import { Row } from '@graphcommerce/next-ui'
import {
  Asset,
  assetWithPoster,
  multilinkHref,
  RichText,
  storyblokEditable,
} from '@graphcommerce/storyblok-ui'
import { Box, ButtonBase, Typography } from '@mui/material'
import type { RowLinksVariantProps } from '../RowLinks'

export function Grid(props: RowLinksVariantProps) {
  const { title, copy, page_links } = props

  return (
    <Row maxWidth={false}>
      {title && (
        <Typography
          variant='h5'
          component='h2'
          sx={(theme) => ({ textTransform: 'uppercase', marginBottom: theme.spacings.md })}
        >
          {title}
        </Typography>
      )}
      {copy && (
        <Box sx={(theme) => ({ marginBottom: theme.spacings.md })}>
          <RichText content={copy} />
        </Box>
      )}
      <Box
        sx={(theme) => ({
          display: 'grid',
          gridTemplateColumns: {
            xs: 'repeat(2, minmax(0, 1fr))',
            md: 'repeat(4, minmax(0, 1fr))',
          },
          columnGap: theme.spacings.sm,
          rowGap: theme.spacings.md,
        })}
      >
        {page_links?.map((pageLink) => {
          const { asset, poster } = assetWithPoster(pageLink.asset)

          return (
            <ButtonBase
              key={pageLink._uid}
              {...storyblokEditable(pageLink)}
              href={multilinkHref(pageLink.url)}
              sx={(theme) => ({
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'stretch',
                justifyContent: 'start',
                textAlign: 'left',
                rowGap: theme.spacings.xs,
                '& img, & video': {
                  display: 'block',
                  width: '100%',
                  height: 'auto',
                  aspectRatio: '4 / 3',
                  objectFit: 'cover',
                  borderRadius: 3,
                },
              })}
            >
              {asset && <Asset asset={asset} poster={poster} sizes={{ 0: '50vw', 960: '25vw' }} />}
              <Box>
                <Typography variant='h6' component='h3'>
                  {pageLink.title}
                </Typography>
                {pageLink.description && <RichText content={pageLink.description} />}
              </Box>
            </ButtonBase>
          )
        })}
      </Box>
    </Row>
  )
}
