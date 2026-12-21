import { Asset, assetWithPoster, storyblokEditable } from '@graphcommerce/storyblok-ui'
import { Box } from '@mui/material'
import type { StoryblokContentAsset as ContentAssetBlok } from '../types'

export function ContentAsset({ blok }: { blok: ContentAssetBlok }) {
  const { asset, poster } = assetWithPoster(blok.asset)
  if (!asset) return null

  return (
    <Box {...storyblokEditable(blok)}>
      <Asset
        asset={asset}
        poster={poster}
        sx={{ display: 'block', width: '100%', maxWidth: '100%', height: 'auto' }}
      />
    </Box>
  )
}
