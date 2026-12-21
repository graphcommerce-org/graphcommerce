import { storyblokEditable } from '@graphcommerce/storyblok-ui'
import type { StoryblokRowHeroBanner as RowHeroBannerBlok } from '../types'
import type { HeroBannerItemProps } from './HeroBannerItem'
import { Grid } from './variant/Grid'
import { Half } from './variant/Half'
import { Swipeable } from './variant/Swipeable'

export type RowHeroBannerProps = {
  blok: RowHeroBannerBlok
  /**
   * Applies to the image of the first banner. Pass `'eager'` where the banner is the LCP element,
   * via the `renderer` of `RowRenderer`.
   */
  loading?: HeroBannerItemProps['loading']
}

type VariantRenderer = Record<string, React.FC<RowHeroBannerProps>>

const variantRenderer: VariantRenderer = { Swipeable, Grid, Half }

export function RowHeroBanner({ blok, loading }: RowHeroBannerProps) {
  const variant = (blok.variant as unknown as string) || 'Swipeable'

  const Renderer = variantRenderer[variant]
  if (!Renderer) {
    if (process.env.NODE_ENV !== 'production')
      return <div>RowHeroBanner renderer for &ldquo;{variant}&rdquo; not found</div>
    return null
  }

  if (!blok.hero_banners?.length) return null

  return (
    <div {...storyblokEditable(blok)}>
      <Renderer blok={blok} loading={loading} />
    </div>
  )
}
