// @vitest-environment happy-dom

import { createTheme, ThemeProvider } from '@mui/material'
import { cleanup, render } from '@testing-library/react'
import type React from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import { Pagination } from './Pagination'
import { PaginationExtended } from './PaginationExtended'

vi.mock('next/router', () => ({ useRouter: () => ({ locale: 'en', pathname: '/' }) }))

vi.mock('@lingui/react/macro', () => ({
  Trans: (props: { children: React.ReactNode }) => props.children,
}))

const theme = Object.assign(createTheme({ cssVariables: true }), { spacings: { lg: '30px' } })

afterEach(() => cleanup())

it('PaginationExtended links a page past the last page to the last page', () => {
  const { container } = render(
    <ThemeProvider theme={theme}>
      <PaginationExtended count={3} page={258} paginationHref={({ page }) => `/page/${page}`} />
    </ThemeProvider>,
  )

  expect(Array.from(container.querySelectorAll('a'), (a) => a.getAttribute('href'))).toEqual([
    '/page/3',
    '/page/1',
    '/page/2',
    '/page/3',
  ])
})

it('Pagination links a page past the last page to the last page', () => {
  const { container } = render(
    <ThemeProvider theme={theme}>
      <Pagination
        count={3}
        page={258}
        renderLink={(page, icon, btnProps) => <a href={`/page/${page}/${btnProps.page}`}>{icon}</a>}
      />
    </ThemeProvider>,
  )

  expect(Array.from(container.querySelectorAll('a'), (a) => a.getAttribute('href'))).toEqual([
    '/page/3/3',
  ])
})
