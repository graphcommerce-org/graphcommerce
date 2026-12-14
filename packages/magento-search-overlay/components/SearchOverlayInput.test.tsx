// @vitest-environment happy-dom
import type { ProductListParams } from '@graphcommerce/magento-product'
import { useForm } from '@graphcommerce/react-hook-form'
import { act, render, renderHook } from '@testing-library/react'
import { SearchInput } from './SearchOverlayInput'

const filters = vi.hoisted(() => ({
  form: undefined as unknown,
  submit: vi.fn(async () => {}),
}))

vi.mock('@graphcommerce/magento-product', () => ({ useProductFiltersPro: () => filters }))
vi.mock('@graphcommerce/magento-search', () => ({
  useSearchResultRemaining: () => ({ remaining: '', resultSearch: '', targetSearch: '' }),
}))
vi.mock('@graphcommerce/ecommerce-ui', () => ({ InputBaseElement: () => null }))
vi.mock('@graphcommerce/next-ui', () => ({ sxx: () => ({}) }))
vi.mock('@lingui/core/macro', () => ({ t: (text: TemplateStringsArray) => text[0] }))
vi.mock('../hooks/useRecentSearches', () => ({
  useRecentSearches: () => ({ updateRecentSearches: () => {} }),
}))
vi.mock('./SearchOverlayProvider', () => ({
  useSearchInput: () => ({ getRootProps: () => ({ ref: null, selected: true }) }),
  useSearchOverlay: () => ({ searchWait: 400 }),
}))

describe('SearchInput', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('searches one time, searchWait ms after the last keystroke', async () => {
    const form = renderHook(() => useForm<{ search: string }>({ defaultValues: { search: '' } }))
      .result.current
    filters.form = form
    render(<SearchInput params={{ search: '' } as ProductListParams} />)

    for (const search of ['s', 'sh', 'shi']) {
      act(() => form.setValue('search', search))
      await act(() => vi.advanceTimersByTimeAsync(100))
    }
    await act(() => vi.advanceTimersByTimeAsync(299))
    expect(filters.submit).not.toHaveBeenCalled()

    await act(() => vi.advanceTimersByTimeAsync(1))
    expect(filters.submit).toHaveBeenCalledTimes(1)
  })
})
