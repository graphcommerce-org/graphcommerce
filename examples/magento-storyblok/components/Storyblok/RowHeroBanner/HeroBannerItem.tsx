import { breakpointVal, HeroBanner } from '@graphcommerce/next-ui'
import type { AssetProps } from '@graphcommerce/storyblok-ui'
import {
  Asset,
  assetWithPoster,
  multilinkHref,
  RichText,
  storyblokEditable,
} from '@graphcommerce/storyblok-ui'
import type { SxProps, Theme } from '@mui/material'
import { Box, Button } from '@mui/material'
import type { StoryblokHeroBanner } from '../types'

export type HeroBannerItemProps = {
  banner: StoryblokHeroBanner
  sx?: SxProps<Theme>
} & Pick<AssetProps, 'loading' | 'sizes'>

export function HeroBannerItem({ banner, loading, sizes, sx }: HeroBannerItemProps) {
  const { asset, poster } = assetWithPoster(banner.asset)
  const heading = (theme: Theme) => ({
    textTransform: 'uppercase',
    mt: 1,
    ...breakpointVal('fontSize', 36, 82, theme.breakpoints.values),
  })

  return (
    <HeroBanner
      {...storyblokEditable(banner)}
      pageLinks={
        !!banner.page_links?.length && (
          <Box
            sx={(theme) => ({
              display: 'flex',
              flexWrap: 'wrap',
              gap: theme.spacings.xs,
              marginTop: theme.spacings.sm,
            })}
          >
            {banner.page_links.map((link) => (
              <Button
                key={link._uid}
                href={multilinkHref(link.url)}
                variant='outlined'
                size='large'
                color='inherit'
              >
                {link.title}
              </Button>
            ))}
          </Box>
        )
      }
      asset={asset && <Asset asset={asset} poster={poster} loading={loading} sizes={sizes} />}
      sx={sx}
    >
      {banner.copy && (
        <RichText
          content={banner.copy}
          sxRenderer={{
            paragraph: { typography: 'overline' },
            h1: heading,
            h2: heading,
            bold: {
              WebkitTextFillColor: 'transparent',
              WebkitTextStroke: '1.2px currentColor',
            },
          }}
        />
      )}
    </HeroBanner>
  )
}
