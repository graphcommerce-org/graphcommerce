import type { ApolloClient } from '@graphcommerce/graphql'
import type { SbBlokData } from '@storyblok/react'
import { describe, expect, it, vi } from 'vitest'
import { findBloks } from './findBloks'
import { resolveStoryblokShopTheLook, type ShopTheLookHotspotBlok } from './resolveShopTheLook'

const hotspot = (sku: string) => ({ _uid: sku, component: 'shop_the_look_hotspot', sku })

const body = [
  { _uid: 'a', component: 'row_quote' },
  {
    _uid: 'b',
    component: 'row_shop_the_look_swiper',
    shop_the_look_items: [
      { _uid: 'c', component: 'shop_the_look_item', hotspots: [hotspot('A'), hotspot(' B ')] },
      { _uid: 'd', component: 'shop_the_look_item', hotspots: [hotspot('A'), hotspot('X')] },
    ],
  },
] as SbBlokData[]

describe('findBloks', () => {
  it('finds the bloks of a component at each depth', () => {
    expect(findBloks(body, 'shop_the_look_hotspot').map((blok) => blok._uid)).toEqual([
      'A',
      ' B ',
      'A',
      'X',
    ])
    expect(findBloks(body, 'row_quote')).toHaveLength(1)
    expect(findBloks(body, 'row_product')).toHaveLength(0)
  })
})

describe('resolveStoryblokShopTheLook', () => {
  it('queries each sku one time and attaches the product to its hotspots', async () => {
    const query = vi.fn().mockResolvedValue({
      data: { products: { items: [{ sku: 'A' }, { sku: 'B' }] } },
    })

    await resolveStoryblokShopTheLook(body, { query } as unknown as ApolloClient)

    expect(query).toHaveBeenCalledTimes(1)
    expect(query.mock.calls[0][0].variables.filters).toEqual({ sku: { in: ['A', 'B', 'X'] } })

    const hotspots = findBloks<ShopTheLookHotspotBlok>(body, 'shop_the_look_hotspot')
    expect(hotspots.map((blok) => blok.product?.sku)).toEqual(['A', 'B', 'A', undefined])
    expect('product' in hotspots[3]).toBe(false)
  })

  it('sends no query for a body without hotspots', async () => {
    const query = vi.fn()
    await resolveStoryblokShopTheLook([body[0]], { query } as unknown as ApolloClient)
    expect(query).not.toHaveBeenCalled()
  })
})
