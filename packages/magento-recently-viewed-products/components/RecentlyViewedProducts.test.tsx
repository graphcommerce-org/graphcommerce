// @vitest-environment happy-dom
import type { ProductListItemType, ProductScrollerProps } from '@graphcommerce/magento-product'
import type { PluginProps } from '@graphcommerce/next-config'
import { cleanup, render } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { RecentlyViewedProducts, type RecentlyViewedProductsProps } from './RecentlyViewedProducts'

const mocks = vi.hoisted(() => ({
  skus: [] as { sku: string }[],
  productList: { loading: false, products: [] as unknown[] },
  scroller: vi.fn((_props: { items: unknown[] }) => null),
}))

vi.mock('@graphcommerce/magento-product', () => ({ ProductScroller: mocks.scroller }))
vi.mock('@graphcommerce/next-config/config', () => ({ recentlyViewedProducts: { enabled: true } }))
// Codegen wraps RecentlyViewedProducts with this plugin when demoMode is enabled
vi.mock(
  '@graphcommerce/demo-magento-graphcommerce/plugins/demo/DemoRecentlyViewedProducts',
  () => ({
    RecentlyViewedProducts: ({ Prev, ...props }: PluginProps<RecentlyViewedProductsProps>) => (
      <Prev {...props} />
    ),
  }),
)
vi.mock('motion/react', () => ({ useInView: () => true }))
vi.mock('../hooks', () => ({
  useRecentlyViewedSkus: () => ({ skus: mocks.skus }),
  useRecentlyViewedProducts: () => mocks.productList,
}))

const product = (uid: string) => ({ __typename: 'SimpleProduct', uid }) as ProductListItemType
const skeleton = (uid: string) => ({ __typename: 'Skeleton', uid })
const renderer = {} as ProductScrollerProps['productListRenderer']

const renderedItems = () => {
  render(<RecentlyViewedProducts productListRenderer={renderer} />)
  return mocks.scroller.mock.lastCall?.[0].items
}

afterEach(cleanup)

it('shows a skeleton for each product on the first load', () => {
  mocks.skus = [{ sku: 'A' }, { sku: 'B' }]
  mocks.productList = { loading: true, products: [] }
  expect(renderedItems()).toEqual([skeleton('0'), skeleton('1')])
})

it('keeps the loaded products visible while the list updates', () => {
  mocks.skus = [{ sku: 'A' }, { sku: 'B' }]
  mocks.productList = { loading: true, products: [product('A'), product('B')] }
  expect(renderedItems()).toEqual([product('A'), product('B')])
})

it('adds a skeleton for a product that is not loaded yet', () => {
  mocks.skus = [{ sku: 'A' }, { sku: 'B' }]
  mocks.productList = { loading: true, products: [product('B')] }
  expect(renderedItems()).toEqual([product('B'), skeleton('0')])
})
