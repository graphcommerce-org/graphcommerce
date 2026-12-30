import { responsiveVal, Row } from '@graphcommerce/next-ui'
import { HeroBannerItem } from '../HeroBannerItem'
import type { RowHeroBannerProps } from '../RowHeroBanner'

export function Half({ blok, loading }: RowHeroBannerProps) {
  return (
    <Row maxWidth={false} sx={(theme) => ({ display: 'grid', gap: theme.spacings.sm })}>
      {blok.hero_banners.map((banner, index) => (
        <HeroBannerItem
          key={banner._uid}
          banner={banner}
          loading={index === 0 ? loading : undefined}
          sizes={{ 0: '100vw', 960: '50vw' }}
          sx={(theme) => ({
            marginBottom: 0,
            '& .HeroBanner-wrapper': {
              gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' },
            },
            '& .HeroBanner-copy': {
              gridArea: { xs: '2 / 1', md: '1 / 1' },
              minHeight: { md: 'min(60vh,720px)' },
              padding: theme.spacings.xl,
              background: theme.vars.palette.primary.main,
              color: theme.vars.palette.primary.contrastText,
            },
            '& :is(h1, h2)': { fontSize: responsiveVal(28, 50) },
            // Each second banner has its asset on the left.
            '&:nth-of-type(even) .HeroBanner-copy': { gridArea: { md: '1 / 2' } },
            '& .HeroBanner-asset': {
              gridArea: { xs: '1 / 1', md: '1 / 2' },
              minHeight: { xs: 'min(50vh,400px)', md: 0 },
            },
            '&:nth-of-type(even) .HeroBanner-asset': { gridArea: { md: '1 / 1' } },
          })}
        />
      ))}
    </Row>
  )
}
