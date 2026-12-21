import { responsiveVal, Row } from '@graphcommerce/next-ui'
import { HeroBannerItem } from '../HeroBannerItem'
import type { RowHeroBannerProps } from '../RowHeroBanner'

export function Grid({ blok, loading }: RowHeroBannerProps) {
  const banners = blok.hero_banners

  return (
    <Row
      maxWidth={false}
      sx={(theme) => ({
        display: 'grid',
        gridTemplateColumns: {
          xs: '1fr',
          md: banners.length > 1 ? 'repeat(2, minmax(0, 1fr))' : '1fr',
        },
        gap: theme.spacings.sm,
      })}
    >
      {banners.map((banner, index) => (
        <HeroBannerItem
          key={banner._uid}
          banner={banner}
          loading={index === 0 ? loading : undefined}
          sizes={banners.length > 1 ? { 0: '100vw', 960: '50vw' } : '100vw'}
          sx={(theme) => ({
            marginBottom: 0,
            '& .HeroBanner-copy': {
              minHeight: { xs: 'min(50vh,400px)', md: 'min(60vh,720px)' },
              alignContent: 'end',
              justifyItems: 'start',
              textAlign: 'left',
              hyphens: 'auto',
              color: theme.vars.palette.common.white,
            },
            '& .HeroBanner-asset::after': {
              content: '""',
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(to top, rgb(0 0 0 / 0.65), rgb(0 0 0 / 0) 65%)',
            },
            '& :is(h1, h2)': { fontSize: responsiveVal(28, 50) },
          })}
        />
      ))}
    </Row>
  )
}
