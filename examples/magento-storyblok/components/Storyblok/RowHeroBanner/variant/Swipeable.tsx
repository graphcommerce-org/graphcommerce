import { Scroller, ScrollerButton, ScrollerProvider } from '@graphcommerce/framer-scroller'
import { iconChevronLeft, iconChevronRight, IconSvg } from '@graphcommerce/next-ui'
import { Box } from '@mui/material'
import { HeroBannerItem } from '../HeroBannerItem'
import type { RowHeroBannerProps } from '../RowHeroBanner'

export function Swipeable({ blok, loading }: RowHeroBannerProps) {
  const banners = blok.hero_banners

  return (
    <ScrollerProvider scrollSnapAlign='center'>
      <Box sx={(theme) => ({ position: 'relative', marginBottom: theme.spacings.xxl })}>
        <Scroller hideScrollbar disableDrag={banners.length < 2} sx={{ gridAutoColumns: '100%' }}>
          {banners.map((banner, index) => (
            <HeroBannerItem
              key={banner._uid}
              banner={banner}
              loading={index === 0 ? loading : undefined}
              sizes='100vw'
              sx={(theme) => ({
                marginBottom: 0,
                '& .HeroBanner-copy': {
                  minHeight: { xs: 'min(70vh,600px)', md: 'min(70vh,1080px)' },
                  [theme.breakpoints.up('sm')]: {
                    padding: theme.spacings.xl,
                    justifyItems: 'start',
                    alignContent: 'center',
                    textAlign: 'left',
                    width: '50%',
                  },
                },
              })}
            />
          ))}
        </Scroller>
        {banners.length > 1 && (
          <Box
            sx={(theme) => ({
              position: 'absolute',
              right: `calc(${theme.page.horizontal} + ${theme.spacings.sm})`,
              bottom: theme.spacings.sm,
              display: 'flex',
              gap: theme.spacings.xxs,
            })}
          >
            <ScrollerButton direction='left' size='responsive' showButtons='always'>
              <IconSvg src={iconChevronLeft} />
            </ScrollerButton>
            <ScrollerButton direction='right' size='responsive' showButtons='always'>
              <IconSvg src={iconChevronRight} />
            </ScrollerButton>
          </Box>
        )}
      </Box>
    </ScrollerProvider>
  )
}
