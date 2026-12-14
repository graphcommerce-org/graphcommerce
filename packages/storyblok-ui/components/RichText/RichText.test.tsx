import { createTheme, ThemeProvider } from '@mui/material'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it, vi } from 'vitest'
import type { StoryblokRichtextData } from '../../types'
import { RichText } from './RichText'

vi.mock('@graphcommerce/next-ui', () => ({ sxx: (...sx: unknown[]) => sx.flat() }))
vi.mock('@storyblok/react', () => ({ StoryblokComponent: () => null }))
vi.mock('../Asset', () => ({ Asset: () => null }))

const cell = (text: string, attrs: Record<string, unknown> = {}): StoryblokRichtextData => ({
  type: 'tableCell',
  attrs: { colspan: 1, rowspan: 1, colwidth: null, backgroundColor: null, ...attrs },
  content: [{ type: 'paragraph', content: [{ type: 'text', text }] }],
})

const markup = (...rows: StoryblokRichtextData[][]) =>
  renderToStaticMarkup(
    <ThemeProvider
      theme={createTheme({ cssVariables: true, spacings: { sm: '1px', md: '1px' } } as object)}
    >
      <RichText
        content={{
          type: 'doc',
          content: [
            { type: 'table', content: rows.map((content) => ({ type: 'tableRow', content })) },
          ],
        }}
      />
    </ThemeProvider>,
  )

// Without the `<style>` elements that Emotion adds between the elements.
const render = (...rows: StoryblokRichtextData[][]) =>
  markup(...rows).replace(/<style[^>]*>.*?<\/style>/g, '')

it('renders the rows in a tbody', () => {
  expect(render([cell('a')])).toMatch(/<tbody><tr[^>]*><td/)
})

it('gives a column the width of the Storyblok editor', () => {
  const html = render(
    [cell('Cookie'), cell('Duration', { colwidth: [103] }), cell('Description')],
    [cell('a'), cell('b', { colwidth: [103] }), cell('c')],
  )

  expect(html).toContain('<colgroup><col/><col style="width:103px"/><col/></colgroup>')
  expect(html).toMatch(/<table [^>]*style="table-layout:fixed;min-width:153px"/)
  expect(html).not.toContain('colwidth')
})

it('makes a table as wide as its columns when each column has a width', () => {
  const html = render([cell('a', { colwidth: [100] }), cell('b', { colwidth: [200] })])

  expect(html).toMatch(/<table [^>]*style="table-layout:fixed;width:300px"/)
})

it('lets the content size the columns of a table without column widths', () => {
  const html = render([cell('a'), cell('b')])

  expect(html).not.toContain('<colgroup>')
  expect(html).not.toMatch(/<table [^>]*style=/)
})

it('renders merged cells', () => {
  const html = render(
    [cell('a', { colspan: 2, colwidth: [80, 240] }), cell('b', { rowspan: 2 })],
    [cell('c', { colwidth: [80] }), cell('d', { colwidth: [240] })],
  )

  expect(html).toContain('<col style="width:80px"/><col style="width:240px"/><col/>')
  expect(html).toMatch(/<td[^>]* colSpan="2"/)
  expect(html).toMatch(/<td[^>]* rowSpan="2"/)
})

it('gives a header cell the alignment of the Storyblok editor', () => {
  const header = { ...cell('a', { align: 'center' }), type: 'tableHeader' }

  // The editor value comes after the default header style in the same CSS rule.
  expect(markup([header])).toMatch(/text-align:left;[^}]*text-align:center/)
})
