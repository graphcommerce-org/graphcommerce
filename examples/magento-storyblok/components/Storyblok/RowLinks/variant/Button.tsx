import { VariantInline } from '@graphcommerce/next-ui'
import { multilinkHref, storyblokEditable } from '@graphcommerce/storyblok-ui'
import { Button as MuiButton } from '@mui/material'
import type { RowLinksVariantProps } from '../RowLinks'

export function Button(props: RowLinksVariantProps) {
  const { title, page_links } = props

  return (
    <VariantInline title={title ?? ''} maxWidth={false}>
      {page_links?.map((pageLink) => (
        <MuiButton
          key={pageLink._uid}
          {...storyblokEditable(pageLink)}
          href={multilinkHref(pageLink.url)}
          variant='outlined'
          color='inherit'
          size='large'
        >
          {pageLink.title}
        </MuiButton>
      ))}
    </VariantInline>
  )
}
