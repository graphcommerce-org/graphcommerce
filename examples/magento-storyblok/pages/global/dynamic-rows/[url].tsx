import type { PageOptions } from '@graphcommerce/framer-next-pages'
import { cacheFirst } from '@graphcommerce/graphql'
import { StoreConfigDocument } from '@graphcommerce/magento-store'
import type { GetStaticProps } from '@graphcommerce/next-ui'
import { LayoutHeader, PageMeta, revalidate } from '@graphcommerce/next-ui'
import {
  fetchStory,
  useStoryblokState,
  type StoryblokBlokProps,
  type StoryblokStory,
} from '@graphcommerce/storyblok-ui'
import { Typography } from '@mui/material'
import type { GetStaticPaths } from 'next'
import type { LayoutNavigationProps } from '../../../components'
import { LayoutDocument, LayoutNavigation } from '../../../components'
import { RowRenderer } from '../../../components/Storyblok/RowRenderer'
import type { StoryblokDynamicRow } from '../../../components/Storyblok/types'
import { graphqlSharedClient, graphqlSsrClient } from '../../../lib/graphql/graphqlSsrClient'
import { fetchGlobalConfig, useEditorState } from '../../../lib/storyblok'

type Props = { story: StoryblokStory }
type RouteProps = { url: string }
type GetPageStaticPaths = GetStaticPaths<RouteProps>
type GetPageStaticProps = GetStaticProps<LayoutNavigationProps, Props, RouteProps>

/** The preview of a `dynamic_row` story in the Visual Editor. */
function DynamicRowPage(props: Props) {
  const { story: initialStory } = props
  const story = useStoryblokState<StoryblokBlokProps<StoryblokDynamicRow>>(
    initialStory,
    useEditorState(),
  )

  return (
    <>
      <PageMeta title={story?.name ?? ''} metaRobots={['noindex', 'nofollow']} />
      <LayoutHeader />
      <Typography variant='h6' color='text.secondary' align='center' sx={{ py: 4 }}>
        Rows of the slot {story?.content.slot}
      </Typography>
      {story?.content.rows && <RowRenderer content={story.content.rows} />}
    </>
  )
}

DynamicRowPage.pageOptions = {
  Layout: LayoutNavigation,
} as PageOptions

export default DynamicRowPage

export const getStaticPaths: GetPageStaticPaths = () => ({ paths: [], fallback: 'blocking' })

export const getStaticProps: GetPageStaticProps = async (context) => {
  const client = graphqlSharedClient(context)
  const conf = client.query({ query: StoreConfigDocument })
  const staticClient = graphqlSsrClient(context)

  const layout = staticClient.query({
    query: LayoutDocument,
    fetchPolicy: cacheFirst(staticClient),
  })

  const storyPage = fetchStory(`global/dynamic-rows/${context.params?.url}`, context, staticClient)
  const globalConfig = fetchGlobalConfig(context)

  const story = (await storyPage).data?.story
  if (story?.content.component !== 'dynamic_row')
    return { notFound: true, revalidate: revalidate() }

  return {
    props: {
      story,
      globalConfig: (await globalConfig)?.content ?? null,
      ...(await layout).data,
      apolloState: await conf.then(() => client.cache.extract()),
    },
    revalidate: revalidate(),
  }
}
