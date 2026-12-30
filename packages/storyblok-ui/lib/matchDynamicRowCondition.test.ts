import { describe, expect, it } from 'vitest'
import { matchDynamicRowCondition, type DynamicRowCondition } from './matchDynamicRowCondition'

const product = {
  sku: 'GC-1114',
  price_range: { minimum_price: { final_price: { value: 0 } } },
  categories: [
    { url_path: 'men/art', breadcrumbs: [{ category_url_path: 'men' }] },
    { url_path: 'women', breadcrumbs: null },
  ],
}

const text = (property: string, value: string) =>
  ({ _uid: property, component: 'condition_text', property, value }) as DynamicRowCondition

const number = (operator: 'EQUAL' | 'LTE' | 'GTE', value: string) =>
  ({
    _uid: operator,
    component: 'condition_number',
    property: 'price_range.minimum_price.final_price.value',
    operator,
    value,
  }) as DynamicRowCondition

describe('matchDynamicRowCondition', () => {
  it('matches a text against each value of a path through arrays', () => {
    expect(matchDynamicRowCondition(text('sku', 'GC-1114'), product)).toBe(true)
    expect(matchDynamicRowCondition(text('categories.url_path', 'women'), product)).toBe(true)
    expect(
      matchDynamicRowCondition(text('categories.breadcrumbs.category_url_path', 'men'), product),
    ).toBe(true)
    expect(matchDynamicRowCondition(text('categories.url_path', 'men'), product)).toBe(false)
    expect(matchDynamicRowCondition(text('categories.missing', 'undefined'), product)).toBe(false)
  })

  it('matches a number with an operator, also the number 0', () => {
    expect(matchDynamicRowCondition(number('EQUAL', '0'), product)).toBe(true)
    expect(matchDynamicRowCondition(number('LTE', '7.5'), product)).toBe(true)
    expect(matchDynamicRowCondition(number('GTE', '7.5'), product)).toBe(false)
    expect(matchDynamicRowCondition(number('EQUAL', ''), product)).toBe(false)
  })

  it('nests conditions in and / or', () => {
    const and = (conditions: DynamicRowCondition[]) =>
      ({ _uid: 'and', component: 'condition_and', conditions }) as DynamicRowCondition
    const or = (conditions: DynamicRowCondition[]) =>
      ({ _uid: 'or', component: 'condition_or', conditions }) as DynamicRowCondition

    expect(
      matchDynamicRowCondition(and([text('sku', 'GC-1114'), number('LTE', '1')]), product),
    ).toBe(true)
    expect(matchDynamicRowCondition(and([text('sku', 'X'), number('LTE', '1')]), product)).toBe(
      false,
    )
    expect(
      matchDynamicRowCondition(and([or([text('sku', 'X'), text('sku', 'GC-1114')])]), product),
    ).toBe(true)
    expect(matchDynamicRowCondition(or([]), product)).toBe(false)
  })
})
