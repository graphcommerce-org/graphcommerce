import { renderToStaticMarkup } from 'react-dom/server'
import { RichText } from './RichText'
import type { ElementNode } from './types'

const render = (children: ElementNode['children']) =>
  renderToStaticMarkup(<RichText raw={{ type: 'paragraph', children }} />)

it('underlines a text with the underline mark of Hygraph', () => {
  expect(render([{ text: 'underline', underline: true }])).toContain('text-decoration:underline')
})
