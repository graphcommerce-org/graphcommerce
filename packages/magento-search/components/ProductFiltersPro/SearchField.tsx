import { iconSearch, IconSvg, showPageLoadIndicator, sxx } from '@graphcommerce/next-ui'
import { t } from '@lingui/core/macro'
import type { FabProps } from '@mui/material'
import { Fab } from '@mui/material'
import dynamic from 'next/dynamic'
import { useCallback, useMemo, useState } from 'react'
import type { ProductFiltersProSearchInputProps } from './ProductFiltersProSearchInput'
import { useSearchPageAndParam } from './useSearchPageAndParam'

export type SearchFieldProps = ProductFiltersProSearchInputProps & {
  fab?: FabProps
  visible?: boolean
  searchField?: Record<string, unknown>
}

const ProductFiltersProSearchInputLazy = dynamic(
  async () => (await import('./ProductFiltersProSearchInput')).ProductFiltersProSearchOutlinedInput,
)

export function SearchField(props: SearchFieldProps) {
  const { fab, formControl, visible: incomingVisible, searchField, ...inputProps } = props

  const [searchPage] = useSearchPageAndParam()
  const [expanded, setExpanded] = useState(searchPage)
  useMemo(() => {
    if (!searchPage) setExpanded(searchPage)
  }, [searchPage])

  const visible = incomingVisible || expanded || searchPage
  const focus = useCallback((element: HTMLInputElement | null) => element?.focus(), [])

  return (
    <>
      {visible && (
        <ProductFiltersProSearchInputLazy
          {...inputProps}
          formControl={formControl}
          inputRef={expanded ? focus : undefined}
          buttonProps={{
            onClick: () => {
              setExpanded(false)
            },
          }}
          onBlur={() => {
            if (!searchPage && !showPageLoadIndicator.get()) setExpanded(false)
          }}
        />
      )}
      <Fab
        onClick={() => {
          setExpanded(true)
        }}
        color='inherit'
        size='large'
        aria-label={t`Search`}
        {...fab}
        sx={sxx(
          visible ? { display: { xs: 'none' } } : { display: { xs: 'inline-flex' } },
          fab?.sx,
        )}
      >
        <IconSvg src={iconSearch} size='large' />
      </Fab>
    </>
  )
}
