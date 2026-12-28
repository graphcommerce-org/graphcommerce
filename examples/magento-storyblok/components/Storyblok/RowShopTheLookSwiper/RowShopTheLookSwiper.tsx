import { Scroller, ScrollerDots, ScrollerProvider } from '@graphcommerce/framer-scroller'
import { Row } from '@graphcommerce/next-ui'
import { storyblokEditable } from '@graphcommerce/storyblok-ui'
import { Box, Typography } from '@mui/material'
import type { StoryblokRowShopTheLookSwiper as RowShopTheLookSwiperBlok } from '../types'
import { ShopTheLookItem } from './ShopTheLookItem'

export function RowShopTheLookSwiper({ blok }: { blok: RowShopTheLookSwiperBlok }) {
  const items = blok.shop_the_look_items ?? []
  if (!items.length) return null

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
      <Box sx={{ position: 'relative' }}>
        <ScrollerProvider scrollSnapAlign='center' scrollSnapStop='always'>
          <Scroller
            hideScrollbar
            disableDrag={items.length < 2}
            sx={{ gridAutoColumns: '100%', alignItems: 'center' }}
          >
            {items.map((item) => (
              <ShopTheLookItem key={item._uid} blok={item} />
            ))}
          </Scroller>
          <ScrollerDots
            sx={(theme) => ({
              position: 'absolute',
              bottom: theme.spacings.xs,
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 1,
              marginInline: 0,
              color: theme.vars.palette.common.white,
              '& .ScrollerDot-circle': {
                width: 12,
                height: 12,
                boxSizing: 'border-box',
                border: '2px solid currentColor',
                background: 'transparent',
                opacity: '1 !important',
              },
              '& .ScrollerDot-circle.active': { background: 'currentColor' },
            })}
          />
        </ScrollerProvider>
      </Box>
    </Row>
  )
}
