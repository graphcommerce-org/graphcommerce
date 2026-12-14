// @vitest-environment happy-dom
import { act, renderHook } from '@testing-library/react'
import type { ChangeEvent, KeyboardEvent } from 'react'
import { useProductFiltersProSearchInput } from './ProductFiltersProSearchInput'

const router = vi.hoisted(() => ({ push: vi.fn() }))
const page = vi.hoisted(() => ({ searchPage: true }))
const filters = vi.hoisted(() => ({
  current: {
    form: { setValue: vi.fn(), getValues: vi.fn((): unknown => 1) },
    submit: vi.fn(async () => {}),
  },
}))

vi.mock('next/router', () => ({ useRouter: () => router }))
vi.mock('./useSearchPageAndParam', () => ({
  useSearchPageAndParam: () => [page.searchPage, undefined],
}))
vi.mock('@graphcommerce/magento-product', () => ({ globalFormContextRef: filters }))
vi.mock('@graphcommerce/next-ui', () => ({ iconClose: '', IconSvg: () => null }))
vi.mock('@lingui/core/macro', () => ({ t: (text: TemplateStringsArray) => text[0] }))

type Props = Parameters<typeof useProductFiltersProSearchInput>[0]

function type(input: Props, terms: string[]) {
  terms.forEach((value) => {
    act(() => {
      input.onChange?.({
        target: { value },
        currentTarget: { value },
      } as ChangeEvent<HTMLInputElement>)
      vi.advanceTimersByTime(100)
    })
  })
}

describe('useProductFiltersProSearchInput', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.clearAllMocks()
    page.searchPage = true
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('searches one time, 400 ms after the last keystroke', () => {
    const { result } = renderHook(() => useProductFiltersProSearchInput({}))

    type(result.current, ['s', 'sh', 'shi'])
    act(() => {
      vi.advanceTimersByTime(299)
    })
    expect(filters.current.submit).not.toHaveBeenCalled()

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(filters.current.submit).toHaveBeenCalledTimes(1)
    expect(filters.current.form.setValue).toHaveBeenLastCalledWith('search', 'shi')
  })

  it('does not search for a term of 1 or 2 characters', () => {
    const { result } = renderHook(() => useProductFiltersProSearchInput({}))

    type(result.current, ['s', 'sh'])
    act(() => {
      vi.advanceTimersByTime(1000)
    })

    expect(filters.current.submit).not.toHaveBeenCalled()
  })

  it('searches at once after Enter', () => {
    const { result } = renderHook(() => useProductFiltersProSearchInput({}))

    act(() => {
      result.current.onKeyDown?.({
        key: 'Enter',
        currentTarget: { value: 'shirt' },
      } as KeyboardEvent<HTMLInputElement>)
    })

    expect(filters.current.submit).toHaveBeenCalledTimes(1)
  })

  it('follows searchWait and searchMinLength', () => {
    const { result } = renderHook(() =>
      useProductFiltersProSearchInput({ searchWait: 1000, searchMinLength: 2 }),
    )

    type(result.current, ['s', 'sh'])
    act(() => {
      vi.advanceTimersByTime(899)
    })
    expect(filters.current.submit).not.toHaveBeenCalled()

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(filters.current.submit).toHaveBeenCalledTimes(1)
    expect(result.current).not.toHaveProperty('searchWait')
    expect(result.current).not.toHaveProperty('searchMinLength')
  })

  it('opens the search page one time for a term that is typed on a different page', () => {
    page.searchPage = false
    const { result } = renderHook(() => useProductFiltersProSearchInput({}))

    type(result.current, ['s', 'sh', 'shi', 'shir', 'shirt'])
    expect(router.push).not.toHaveBeenCalled()

    act(() => {
      vi.advanceTimersByTime(300)
    })
    expect(router.push).toHaveBeenCalledTimes(1)
    expect(router.push).toHaveBeenCalledWith('/search/shirt')
  })
})
