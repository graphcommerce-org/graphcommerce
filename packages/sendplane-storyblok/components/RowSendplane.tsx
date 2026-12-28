import { Container } from '@graphcommerce/next-ui'
import type { SendplaneFormFieldsFragment } from '@graphcommerce/sendplane'
import { SendplaneForm } from '@graphcommerce/sendplane'
import type { StoryblokMultilink } from '@graphcommerce/storyblok-ui'
import { multilinkHref, storyblokEditable } from '@graphcommerce/storyblok-ui'
import type { SbBlokData } from '@storyblok/react'

export type RowSendplaneBlok = SbBlokData & {
  component: 'row_sendplane'
  form_id?: string
  submit_label?: string
  success_message?: string
  redirect_page?: StoryblokMultilink
  /** `plugins/sendplaneFetchStory` sets the form on the server. */
  sendplane_form?: SendplaneFormFieldsFragment | null
}

export function RowSendplane({ blok }: { blok: RowSendplaneBlok }) {
  if (!blok.form_id) return null

  // A story link holds a slug without the first slash.
  const href = multilinkHref(blok.redirect_page)
  const redirectUrl = /^(\/|https?:|$)/.test(href) ? href : `/${href}`

  return (
    <Container maxWidth='md' {...storyblokEditable(blok)}>
      <SendplaneForm
        key={blok.form_id}
        formId={blok.form_id}
        sendplaneForm={blok.sendplane_form}
        submitLabel={blok.submit_label}
        successMessage={blok.success_message}
        redirectUrl={redirectUrl}
      />
    </Container>
  )
}
