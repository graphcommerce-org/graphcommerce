import { describe, expect, it, vi } from 'vitest'
import { getProductTierPrice } from './getProductTierPrice'

const config = vi.hoisted(() => ({ magentoVersion: 247 }))
vi.mock(import('@graphcommerce/next-config/config'), async (importOriginal) => ({
  ...(await importOriginal()),
  get magentoVersion() {
    return config.magentoVersion
  },
}))

describe('getProductTierPrice', () => {
  // A tier of 5 pieces for 9 EUR each: Magento 2.4.7 sends the total in final_price.
  it.each([
    [246, 9],
    [247, 45],
    [248, 9],
  ])('returns the price per unit on Magento %i', (magentoVersion, value) => {
    config.magentoVersion = magentoVersion
    const price_tiers = [{ quantity: 5, final_price: { value, currency: 'EUR' as const } }]

    expect(getProductTierPrice({ price_tiers }, 4)).toBeUndefined()
    expect(getProductTierPrice({ price_tiers }, 5)).toEqual({ value: 9, currency: 'EUR' })
  })
})
