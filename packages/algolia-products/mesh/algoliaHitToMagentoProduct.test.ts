import type { Algoliahit } from '@graphcommerce/graphql-mesh'
import { algoliaHitToMagentoProduct, normalizeValue } from './algoliaHitToMagentoProduct'

const storeConfig = { default_display_currency_code: 'EUR', product_url_suffix: '.html' }

const priceRange = (price: Record<string, number>, customerGroup = 0) =>
  algoliaHitToMagentoProduct(
    {
      objectID: '1',
      additionalProperties: {
        sku: 'sku',
        type_id: 'simple',
        url: 'https://example.com/product.html',
        price: { EUR: price },
      },
    } as Algoliahit,
    storeConfig,
    customerGroup,
    undefined,
  )?.price_range

describe('algoliaHitToMagentoProduct', () => {
  it('uses default as the regular price of a simple product', () => {
    const { minimum_price, maximum_price } = priceRange({ default: 20 })!
    expect(minimum_price.regular_price.value).toBe(20)
    expect(minimum_price.final_price.value).toBe(20)
    expect(maximum_price.regular_price.value).toBe(20)
    expect(minimum_price.discount?.percent_off).toBe(0)
  })

  it('calculates the discount of a customer group price', () => {
    const { minimum_price } = priceRange({ default: 20, group_1: 15 }, 1)!
    expect(minimum_price.final_price.value).toBe(15)
    expect(minimum_price.discount?.amount_off).toBe(5)
    expect(minimum_price.discount?.percent_off).toBe(25)
  })

  it('uses default_max as the maximum price of a product with children', () => {
    const { minimum_price, maximum_price } = priceRange({ default: 10, default_max: 30 })!
    expect(minimum_price.regular_price.value).toBe(10)
    expect(maximum_price.regular_price.value).toBe(30)
    expect(maximum_price.final_price.value).toBe(30)
  })
})

describe('normalizeValue', () => {
  it('keeps numbers and booleans', () => {
    expect([0, 1.5, false, true].map(normalizeValue)).toEqual([0, 1.5, false, true])
  })

  it('returns the first non-empty string of an array', () => {
    expect(normalizeValue(['', 'Red', 'Blue'])).toBe('Red')
  })
})
