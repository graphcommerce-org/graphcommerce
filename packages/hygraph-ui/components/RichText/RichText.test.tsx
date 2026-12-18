import { renderToStaticMarkup } from 'react-dom/server'
import { RichText } from './RichText'
import type { ElementNode } from './types'

const render = (children: ElementNode['children']) =>
  renderToStaticMarkup(<RichText raw={{ type: 'paragraph', children }} />)

it('underlines a text with the underline mark of Hygraph', () => {
  expect(render([{ text: 'underline', underline: true }])).toContain('text-decoration:underline')
})

it('renders the superscript and subscript marks of Hygraph as sup and sub', () => {
  const html = render([
    { text: 'superscript', superscript: true },
    { text: 'subscript', subscript: true },
  ])
  expect(html).toMatch(/<sup [^>]*>superscript<\/sup>/)
  expect(html).toMatch(/<sub [^>]*>subscript<\/sub>/)
})
