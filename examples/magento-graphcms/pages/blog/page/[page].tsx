import type { PageOptions } from '@graphcommerce/framer-next-pages'
import { cacheFirst } from '@graphcommerce/graphql'
import { revalidate } from '@graphcommerce/next-ui'
import type { HygraphPagesQuery } from '@graphcommerce/hygraph-ui'
import { hygraphPageContent } from '@graphcommerce/hygraph-ui'
import { StoreConfigDocument } from '@graphcommerce/magento-store'
import type { GetStaticProps } from '@graphcommerce/next-ui'
import {
  Container,
  PageMeta,
  Pagination,
  LayoutTitle,
  LayoutHeader,
  Breadcrumbs,
} from '@graphcommerce/next-ui'
import { Link } from '@mui/material'
import type { GetStaticPaths } from 'next'
import { useRouter } from 'next/router'
import type React from 'react'
import type { BlogListQuery, BlogPathsQuery, LayoutNavigationProps } from '../../../components'
import {
  BlogList,
  BlogListDocument,
  BlogPathsDocument,
  LayoutDocument,
  LayoutNavigation,
  RowRenderer,
} from '../../../components'
import { graphqlSsrClient, graphqlSharedClient } from '../../../lib/graphql/graphqlSsrClient'
import { breadcrumbs } from '@graphcommerce/next-config/config'

type Props = HygraphPagesQuery & BlogListQuery & BlogPathsQuery
type RouteProps = { page: string }
type GetPageStaticPaths = GetStaticPaths<RouteProps>
type GetPageStaticProps = GetStaticProps<LayoutNavigationProps, Props, RouteProps>

const pageSize = 16

function BlogPage(props: Props) {
  const { pages, blogPosts, pagesConnection } = props
  const router = useRouter()
  const page = pages[0]
  const title = page.title ?? ''

  return (
    <>
      <PageMeta title={title} metaDescription={title} canonical={`/${page.url}`} />

      <LayoutHeader floatingMd hideMd={breadcrumbs}>
        <LayoutTitle size='small' component='span'>
          {title}
        </LayoutTitle>
      </LayoutHeader>

      <Container maxWidth={false}>
        {breadcrumbs && <Breadcrumbs breadcrumbs={[{ href: `/${page.url}`, name: title }]} />}
        <LayoutTitle variant='h1'>{title}</LayoutTitle>
      </Container>

      <BlogList blogPosts={blogPosts} />
      <Pagination
        count={Math.ceil(pagesConnection.aggregate.count / pageSize)}
        page={Number(router.query.page ? router.query.page : 1)}
        renderLink={(p: number, icon: React.ReactNode) => (
          <Link href={p === 1 ? '/blog' : `/blog/page/${p}`} color='primary' underline='hover'>
            {icon}
          </Link>
        )}
      />

      <RowRenderer content={page.content} />
    </>
  )
}

BlogPage.pageOptions = {
  Layout: LayoutNavigation,
} as PageOptions

export default BlogPage

// eslint-disable-next-line @typescript-eslint/require-await
export const getStaticPaths: GetPageStaticPaths = async ({ locales = [] }) => {
  if (process.env.NODE_ENV === 'development') return { paths: [], fallback: 'blocking' }

  const responses = locales.map(async (locale) => {
    const staticClient = graphqlSsrClient({ locale })
    const blogPosts = staticClient.query({ query: BlogPathsDocument })
    const total = Math.ceil(
      ((await blogPosts).data?.pagesConnection?.aggregate?.count ?? 0) / pageSize,
    )
    const pages: string[] = []
    for (let i = 1; i < total - 1; i++) {
      pages.push(String(i + 1))
    }
    return pages.map((page) => ({ params: { page }, locale }))
  })
  const paths = (await Promise.all(responses)).flat(1)
  return { paths, fallback: 'blocking' }
}

export const getStaticProps: GetPageStaticProps = async (context) => {
  const { params } = context
  const skip = Math.abs((Number(params?.page ?? '1') - 1) * pageSize)
  const client = graphqlSharedClient(context)
  const staticClient = graphqlSsrClient(context)
  const conf = client.query({ query: StoreConfigDocument })

  const defaultPage = hygraphPageContent(staticClient, 'blog')
  const layout = staticClient.query({
    query: LayoutDocument,
    fetchPolicy: cacheFirst(staticClient),
  })

  const blogPosts = staticClient.query({
    query: BlogListDocument,
    variables: { currentUrl: ['blog'], first: pageSize, skip },
  })
  const blogPaths = staticClient.query({ query: BlogPathsDocument })

  const defaultPageData = (await defaultPage).data
  const blogPostsData = (await blogPosts).data
  const blogPathsData = (await blogPaths).data

  if (!defaultPageData?.pages?.[0]) return { notFound: true, revalidate: revalidate() }
  if (!blogPostsData?.blogPosts?.length) return { notFound: true, revalidate: revalidate() }
  if (!blogPathsData) return { notFound: true, revalidate: revalidate() }
  if (Number(params?.page) <= 0) return { notFound: true, revalidate: revalidate() }

  return {
    props: {
      ...defaultPageData,
      ...blogPostsData,
      ...blogPathsData,
      ...(await layout).data,
      urlEntity: { relative_url: 'blog' },
      apolloState: await conf.then(() => client.cache.extract()),
    },
    revalidate: revalidate(),
  }
}
