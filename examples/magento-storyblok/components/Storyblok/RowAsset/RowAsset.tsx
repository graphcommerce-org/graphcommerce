import { Row } from '@graphcommerce/next-ui'
import { parseDimensions, storyblokEditable } from '@graphcommerce/storyblok-ui'
import { ContentAsset } from '../ContentAsset/ContentAsset'
import type { StoryblokRowAsset as RowAssetBlok } from '../types'

export function RowAsset({ blok }: { blok: RowAssetBlok }) {
  const assets = blok.asset ?? []
  const columns = (count: number) => `repeat(${count}, minmax(0, 1fr))`
  const pairs = assets.length === 4
  // Side by side, each asset takes the shape of the first, so the row has one height.
  // The address of a video holds no size.
  const first = parseDimensions(assets[0]?.asset?.filename ?? '')
  const shape = first ? `${first.width} / ${first.height}` : '16 / 9'

  return (
    <Row
      {...storyblokEditable(blok)}
      sx={(theme) => ({
        display: 'grid',
        gridTemplateColumns: {
          xs: pairs ? columns(2) : '1fr',
          sm: columns(pairs ? 2 : assets.length),
          md: columns(assets.length),
        },
        gap: theme.spacings.sm,
        ...(assets.length > 1 && {
          '& img, & video': {
            aspectRatio: { xs: pairs ? shape : 'auto', sm: shape },
            objectFit: 'cover',
          },
        }),
      })}
    >
      {assets.map((item) => (
        <ContentAsset key={item._uid} blok={item} />
      ))}
    </Row>
  )
}
