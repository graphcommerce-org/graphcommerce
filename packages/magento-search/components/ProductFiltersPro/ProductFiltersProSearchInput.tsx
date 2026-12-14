import { globalFormContextRef } from '@graphcommerce/magento-product'
import { iconClose, IconSvg } from '@graphcommerce/next-ui'
import { useDebounce } from '@graphcommerce/react-hook-form'
import { t } from '@lingui/core/macro'
import type {
  ButtonBaseProps,
  FormControlProps,
  IconButtonProps,
  InputBaseProps,
  OutlinedInputProps,
} from '@mui/material'
import { FormControl, IconButton, OutlinedInput, useForkRef } from '@mui/material'
import { useRouter } from 'next/router'
import { useEffect, useRef } from 'react'
import { useSearchPageAndParam } from './useSearchPageAndParam'

type SearchTimingProps = {
  /** Milliseconds between the last keystroke and the search. */
  searchWait?: number
  /** Number of characters from which a typed term starts a search. */
  searchMinLength?: number
}

export function useProductFiltersProSearchInput<
  P extends InputBaseProps & { buttonProps?: ButtonBaseProps } & SearchTimingProps,
>(props: P): P {
  const { buttonProps = {}, inputRef, searchWait = 400, searchMinLength = 3 } = props

  const router = useRouter()
  const [searchPage, searchParam] = useSearchPageAndParam()

  const internalRef = useRef<HTMLInputElement>(null)
  const ref = useForkRef(inputRef, internalRef)
  const initial = useRef(true)

  const search = (value: string) => {
    const context = globalFormContextRef.current
    if (!context || !searchPage) return router.push(`/search/${encodeURIComponent(value)}`)

    // A new currentPage submits the filter form at once, so it changes only on a later page.
    if ((context.form.getValues('currentPage') ?? 1) !== 1) context.form.setValue('currentPage', 1)
    return context.submit()
  }
  const searchDebounced = useDebounce(search, searchWait)

  useEffect(() => {
    initial.current = false
    // When page initially loads, fill in the search field with the search param.
    if (internalRef.current && initial.current && searchParam) {
      internalRef.current.selectionStart = searchParam.length
      internalRef.current.selectionEnd = searchParam.length
      return
    }

    // When the user is not focussed on the search field and the value gets updated, update the form.
    if (internalRef.current && internalRef.current !== document.activeElement && searchParam)
      internalRef.current.value = searchParam
  }, [searchParam])

  const result: P = {
    placeholder: t`Search all products...`,
    ...props,
    inputRef: ref,
    name: 'search',
    type: 'text',
    defaultValue: searchParam,
    onKeyDown: (e) => {
      if (e.key === 'Enter') {
        const { value } = e.currentTarget
        const { length } = value.trim()
        if (length > 0 && length < searchMinLength) return undefined

        searchDebounced.cancel()
        if (searchPage) globalFormContextRef.current?.form.setValue('search', value)
        return search(value)
      }
      return props?.onKeyDown?.(e)
    },
    onChange: (e) => {
      const { value } = e.currentTarget
      const { length } = value.trim()
      if (searchPage) globalFormContextRef.current?.form.setValue('search', value)

      // An empty term on the search page shows all products.
      if (length >= searchMinLength || (length === 0 && searchPage)) searchDebounced(value)
      else searchDebounced.cancel()

      return props.onChange?.(e)
    },
    buttonProps: {
      ...buttonProps,
      onClick: async (e) => {
        const context = globalFormContextRef.current

        if (context?.form.getValues('search')) {
          context.form.setValue('currentPage', 1)
          context.form.setValue('search', '')
          if (internalRef.current) internalRef.current.value = ''
          searchDebounced.cancel()
          await context.submit()
        } else if (searchPage) {
          router.back()
          if (internalRef.current) internalRef.current.value = ''
        } else {
          buttonProps.onClick?.(e)
        }
      },
    },
  }
  delete result.searchWait
  delete result.searchMinLength
  return result
}

export type ProductFiltersProSearchInputProps = OutlinedInputProps & {
  formControl?: FormControlProps
  buttonProps?: IconButtonProps
} & SearchTimingProps

export function ProductFiltersProSearchOutlinedInput(props: ProductFiltersProSearchInputProps) {
  const { buttonProps, formControl, size, ...rest } = useProductFiltersProSearchInput(props)

  return (
    <FormControl variant='outlined' size={size} {...formControl}>
      <OutlinedInput
        color='primary'
        size={size}
        endAdornment={
          <IconButton color='inherit' size='small' {...buttonProps}>
            <IconSvg src={iconClose} size='large' />
          </IconButton>
        }
        {...rest}
      />
    </FormControl>
  )
}
