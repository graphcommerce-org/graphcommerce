import type { FunctionPlugin, PluginConfig } from '@graphcommerce/next-config'
import { SendplaneFormDocument } from '@graphcommerce/sendplane'
import type { fetchStory as fetchStoryType } from '@graphcommerce/storyblok-ui'
import { findBloks } from '@graphcommerce/storyblok-ui'
import type { RowSendplaneBlok } from '../components/RowSendplane'

export const config: PluginConfig = {
  type: 'function',
  module: '@graphcommerce/storyblok-ui',
}

/**
 * Sets the Sendplane form on each `row_sendplane` blok, so the static HTML holds the fields. When
 * Sendplane fails, the page builds without the form and the browser fetches it.
 */
export const fetchStory: FunctionPlugin<typeof fetchStoryType> = async (
  prev,
  slug,
  opts,
  apolloClient,
) => {
  const result = await prev(slug, opts, apolloClient)
  const body = result.data?.story.content.body
  if (!apolloClient || !body) return result

  await Promise.all(
    findBloks<RowSendplaneBlok>(body, 'row_sendplane')
      .filter((blok) => blok.form_id)
      .map(async (blok) => {
        const { data } = await apolloClient.query({
          query: SendplaneFormDocument,
          variables: { id: blok.form_id as string },
          errorPolicy: 'all',
        })
        if (data?.sendplaneForm) blok.sendplane_form = data.sendplaneForm
      }),
  )
  return result
}
