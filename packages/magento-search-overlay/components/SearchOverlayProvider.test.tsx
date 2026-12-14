// @vitest-environment happy-dom
import type { FilterFormProviderProps, ProductFilterParams } from '@graphcommerce/magento-product'
import { act, render } from '@testing-library/react'
import { SearchOverlayProvider, useSearchOverlay } from './SearchOverlayProvider'

const quicksearch = vi.hoisted(() => ({
  handleSubmit: vi.fn(async (_values: unknown, next: () => Promise<void>) => next()),
}))
const filters = vi.hoisted(() => ({
  handleSubmit: undefined as FilterFormProviderProps['handleSubmit'],
}))
vi.mock('../hooks/useQuicksearch', () => ({
  useQuicksearch: () => ({ handleSubmit: quicksearch.handleSubmit, products: undefined }),
}))
vi.mock('@graphcommerce/magento-product', () => ({
  ProductFiltersPro: (props: FilterFormProviderProps) => {
    filters.handleSubmit = props.handleSubmit
    return props.children
  },
  toProductListParams: (values: unknown) => values,
}))
vi.mock('next/router', () => ({ useRouter: () => ({ push: vi.fn() }) }))

function Section() {
  const { params, searchWait } = useSearchOverlay()
  return `${params.search}|${searchWait}`
}

const search = (term: string) =>
  act(async () => {
    await filters.handleSubmit?.({ search: term } as ProductFilterParams, async () => {})
  })

describe('SearchOverlayProvider', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('searches for a term of 3 characters', async () => {
    const { container } = render(
      <SearchOverlayProvider>
        <Section />
      </SearchOverlayProvider>,
    )

    await search('shi')

    expect(quicksearch.handleSubmit).toHaveBeenCalledTimes(1)
    expect(container.textContent).toBe('shi|400')
  })

  it('does not search for a term of 1 or 2 characters', async () => {
    const { container } = render(
      <SearchOverlayProvider>
        <Section />
      </SearchOverlayProvider>,
    )

    await search('shi')
    await search('sh')

    expect(quicksearch.handleSubmit).toHaveBeenCalledTimes(1)
    expect(container.textContent).toBe('|400')
  })

  it('does not search for an empty term', async () => {
    render(
      <SearchOverlayProvider>
        <Section />
      </SearchOverlayProvider>,
    )

    await search('')

    expect(quicksearch.handleSubmit).not.toHaveBeenCalled()
  })

  it('follows searchMinLength', async () => {
    const { container } = render(
      <SearchOverlayProvider searchMinLength={2}>
        <Section />
      </SearchOverlayProvider>,
    )

    await search('s')
    await search('sh')

    expect(quicksearch.handleSubmit).toHaveBeenCalledTimes(1)
    expect(container.textContent).toBe('sh|400')
  })

  it('gives the input the searchWait prop', () => {
    const { container } = render(
      <SearchOverlayProvider searchWait={250}>
        <Section />
      </SearchOverlayProvider>,
    )

    expect(container.textContent).toBe('|250')
  })
})
