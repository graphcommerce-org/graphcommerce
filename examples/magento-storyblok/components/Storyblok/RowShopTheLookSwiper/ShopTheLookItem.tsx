import { Image } from '@graphcommerce/image'
import { ProductListPrice, productPath } from '@graphcommerce/magento-product'
import { iconPlus, IconSvg, MediaQuery, responsiveVal } from '@graphcommerce/next-ui'
import {
  Asset,
  assetWithPoster,
  storyblokEditable,
  type ShopTheLookHotspotBlok,
} from '@graphcommerce/storyblok-ui'
import { Box, Fab, Link, Popover, Typography } from '@mui/material'
import { useState } from 'react'
import type { StoryblokShopTheLookHotspot, StoryblokShopTheLookItem } from '../types'

type Hotspot = StoryblokShopTheLookHotspot & Pick<ShopTheLookHotspotBlok, 'product'>

function Photo(props: Pick<StoryblokShopTheLookItem, 'asset' | 'hotspots'>) {
  const [open, setOpen] = useState<{ uid: string; anchor: HTMLElement; above: boolean } | null>(
    null,
  )
  const { asset } = assetWithPoster(props.asset)
  if (!asset) return null

  /** `resolveStoryblokBloks` of `@graphcommerce/storyblok-ui` writes the `product`. */
  const hotspots = (props.hotspots ?? []) as Hotspot[]

  return (
    <Box
      sx={(theme) => ({
        position: 'relative',
        '& img': {
          display: 'block',
          width: '100%',
          height: 'auto',
          borderRadius: responsiveVal(theme.shape.borderRadius * 2, theme.shape.borderRadius * 3),
        },
      })}
    >
      <Asset asset={asset} sizes='100vw' />
      {hotspots.map((hotspot) => {
        const { product } = hotspot
        if (!product) return null
        const isOpen = open?.uid === hotspot._uid

        return (
          <Box
            key={hotspot._uid}
            {...storyblokEditable(hotspot)}
            sx={{
              position: 'absolute',
              zIndex: 2,
              left: `${Number(hotspot.x)}%`,
              top: `${Number(hotspot.y)}%`,
              transform: 'translate(-50%, -50%)',
            }}
          >
            <Fab
              size='small'
              aria-label={product.name ?? undefined}
              aria-haspopup='dialog'
              aria-expanded={isOpen}
              sx={(theme) => ({
                width: responsiveVal(30, 40),
                height: responsiveVal(30, 40),
                minHeight: 0,
                boxShadow: 6,
                color: theme.vars.palette.text.primary,
                '&, &:hover': { backgroundColor: theme.vars.palette.background.paper },
              })}
              onClick={(event) => {
                const anchor = event.currentTarget
                // The Scroller blocks the focus of a mouse click. The Popover returns focus here.
                anchor.focus({ preventScroll: true })
                setOpen({
                  uid: hotspot._uid,
                  anchor,
                  above: anchor.getBoundingClientRect().top > window.innerHeight / 2,
                })
              }}
            >
              <IconSvg
                src={iconPlus}
                sx={(theme) => ({
                  transition: theme.transitions.create('transform'),
                  transform: isOpen ? 'rotate(45deg)' : 'none',
                })}
              />
            </Fab>
            <Popover
              open={isOpen}
              anchorEl={open?.anchor}
              onClose={() => setOpen(null)}
              anchorOrigin={{ vertical: open?.above ? 'top' : 'bottom', horizontal: 'center' }}
              transformOrigin={{ vertical: open?.above ? 'bottom' : 'top', horizontal: 'center' }}
            >
              <Link
                href={productPath(product.url_key ?? '')}
                color='inherit'
                underline='none'
                sx={(theme) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: theme.spacings.xs,
                  padding: theme.spacings.xs,
                })}
              >
                {product.small_image?.url && (
                  <Image
                    src={product.small_image.url}
                    alt={product.small_image.label ?? ''}
                    width={120}
                    height={120}
                    sizes={responsiveVal(80, 120)}
                    sx={{
                      width: responsiveVal(80, 120),
                      height: responsiveVal(80, 120),
                      objectFit: 'contain',
                    }}
                  />
                )}
                <div>
                  <Typography variant='subtitle2' component='div'>
                    {product.name}
                  </Typography>
                  <ProductListPrice {...product.price_range.minimum_price} />
                </div>
              </Link>
            </Popover>
          </Box>
        )
      })}
    </Box>
  )
}

export function ShopTheLookItem({ blok }: { blok: StoryblokShopTheLookItem }) {
  return (
    <div {...storyblokEditable(blok)}>
      {blok.asset_mobile?.filename ? (
        <>
          <MediaQuery query={(theme) => theme.breakpoints.down('md')}>
            <Photo asset={blok.asset_mobile} hotspots={blok.hotspots_mobile} />
          </MediaQuery>
          <MediaQuery query={(theme) => theme.breakpoints.up('md')}>
            <Photo asset={blok.asset} hotspots={blok.hotspots} />
          </MediaQuery>
        </>
      ) : (
        <Photo asset={blok.asset} hotspots={blok.hotspots} />
      )}
    </div>
  )
}
