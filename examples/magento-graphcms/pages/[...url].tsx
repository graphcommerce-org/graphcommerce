import type { PageOptions } from '@graphcommerce/framer-next-pages'
import { cacheFirst, flushMeasurePerf, PrivateQueryMaskProvider } from '@graphcommerce/graphql'
import { revalidate } from '@graphcommerce/next-ui'
import type { HygraphPagesQuery } from '@graphcommerce/hygraph-ui'
import { Asset, hygraphPageContent } from '@graphcommerce/hygraph-ui'
import {
  appendSiblingsAsChildren,
  CategoryBreadcrumbs,
  CategoryHeroNav,
  CategoryHeroNavTitle,
  CategoryMeta,
  findParentBreadcrumbItem,
  getCategoryStaticPaths,
} from '@graphcommerce/magento-category'
import type {
  FilterTypes,
  ProductFiltersQuery,
  ProductListParams,
  ProductListQuery,
} from '@graphcommerce/magento-product'
import {
  extractUrlQuery,
  getFilterTypes,
  parseParams,
  ProductFiltersDocument,
  productListApplyCategoryDefaults,
  ProductListDocument,
  categoryDefaultsToProductListFilters,
  useProductList,
  productListLink,
  hasUserFilterActive,
} from '@graphcommerce/magento-product'
import {
  redirectOrNotFound,
  redirectProductUrl,
  redirectTo,
  StoreConfigDocument,
} from '@graphcommerce/magento-store'
import type { GetStaticProps, MetaRobots } from '@graphcommerce/next-ui'
import { Container, LayoutHeader, LayoutTitle } from '@graphcommerce/next-ui'
import { t } from '@lingui/core/macro'
import type { GetStaticPaths } from 'next'
import type { LayoutNavigationProps } from '../components'
import {
  ProductListLayoutClassic,
  ProductListLayoutDefault,
  ProductListLayoutSidebar,
  LayoutDocument,
  LayoutNavigation,
  RowProduct,
  RowRenderer,
} from '../components'
import type { CategoryPageQuery } from '../graphql/CategoryPage.gql'
import { CategoryPageDocument } from '../graphql/CategoryPage.gql'
import { graphqlSharedClient, graphqlSsrClient } from '../lib/graphql/graphqlSsrClient'
import {
  breadcrumbs,
  productFiltersLayout,
  productFiltersPro,
} from '@graphcommerce/next-config/config'

export type CategoryProps = CategoryPageQuery &
  HygraphPagesQuery &
  ProductListQuery &
  ProductFiltersQuery & { filterTypes?: FilterTypes; params?: ProductListParams }
export type CategoryRoute = { url: string[] }

type GetPageStaticPaths = GetStaticPaths<CategoryRoute>
type GetPageStaticProps = GetStaticProps<LayoutNavigationProps, CategoryProps, CategoryRoute>

function CategoryPage(props: CategoryProps) {
  const { categories, pages, ...rest } = props
  const { mask, ...productList } = useProductList({
    ...rest,
    category: categories?.items?.[0],
  })
  const { products, params, category } = productList

  const isLanding = category?.display_mode === 'PAGE'
  const page: HygraphPagesQuery['pages'][number] | undefined = pages?.[0]
  const isCategory = params && category && products?.items

  return (
    <PrivateQueryMaskProvider mask={mask}>
      <CategoryMeta
        params={params}
        title={page?.metaTitle}
        metaDescription={page?.metaDescription}
        metaRobots={page?.metaRobots.toLowerCase().split('_') as MetaRobots[]}
        canonical={page?.url ? `/${page.url}` : undefined}
        {...category}
      />
      <LayoutHeader floatingMd hideMd={breadcrumbs}>
        <LayoutTitle size='small' component='span'>
          {category?.name ?? page?.title}
        </LayoutTitle>
      </LayoutHeader>
      {!isCategory && !isLanding && (
        <Container maxWidth={false}>
          <LayoutTitle variant='h1' gutterTop gutterBottom>
            {page.title}
          </LayoutTitle>
        </Container>
      )}
      {isCategory && isLanding && (
        <>
          {breadcrumbs && (
            <Container maxWidth={false}>
              <CategoryBreadcrumbs
                category={category}
                sx={(theme) => ({
                  height: 0,
                  [theme.breakpoints.down('md')]: {
                    '& .MuiBreadcrumbs-ol': { justifyContent: 'center' },
                  },
                })}
              />
            </Container>
          )}
          <CategoryHeroNav
            {...category}
            asset={page?.asset && <Asset asset={page.asset} loading='eager' />}
            title={<CategoryHeroNavTitle>{category?.name}</CategoryHeroNavTitle>}
          />
        </>
      )}
      {isCategory && !isLanding && (
        <>
          {productFiltersPro && productFiltersLayout === 'SIDEBAR' && (
            <ProductListLayoutSidebar
              {...productList}
              key={category.uid}
              title={category.name ?? page.title ?? ''}
              id={category.uid}
              category={category}
            />
          )}
          {productFiltersPro && productFiltersLayout !== 'SIDEBAR' && (
            <ProductListLayoutDefault
              {...productList}
              key={category.uid}
              title={category.name ?? page.title ?? ''}
              id={category.uid}
              category={category}
            />
          )}
          {!productFiltersPro && (
            <ProductListLayoutClassic
              {...productList}
              key={category.uid}
              title={category.name ?? page.title ?? ''}
              id={category.uid}
              category={category}
            />
          )}
        </>
      )}
      {page && (
        <RowRenderer
          content={page.content}
          renderer={{
            RowProduct: (rowProps) => (
              <RowProduct
                {...rowProps}
                {...products?.items?.[0]}
                items={products?.items?.slice(0, 8)}
              />
            ),
          }}
        />
      )}
    </PrivateQueryMaskProvider>
  )
}

const pageOptions: PageOptions<LayoutNavigationProps> = {
  Layout: LayoutNavigation,
}
CategoryPage.pageOptions = pageOptions

export default CategoryPage

export const getStaticPaths: GetPageStaticPaths = async ({ locales = [] }) => {
  // Disable getStaticPaths while in development mode
  if (process.env.NODE_ENV === 'development') return { paths: [], fallback: 'blocking' }

  const path = (locale: string) => getCategoryStaticPaths(graphqlSsrClient({ locale }), locale)
  const paths = (await Promise.all(locales.map(path))).flat(1)
  return { paths, fallback: 'blocking' }
}

export const getStaticProps: GetPageStaticProps = async (context) => {
  const { params, locale } = context
  const [url, query] = extractUrlQuery(params)
  if (!url || !query) return { notFound: true, revalidate: revalidate() }

  const client = graphqlSharedClient(context)
  const homeUp = { href: '/', title: t`Home` }
  const conf = client.query({ query: StoreConfigDocument })
  const filterTypes = getFilterTypes(client)

  const staticClient = graphqlSsrClient(context)

  const categoryPage = staticClient.query({
    query: CategoryPageDocument,
    variables: { url },
  })
  const layout = staticClient.query({
    query: LayoutDocument,
    fetchPolicy: cacheFirst(staticClient),
  })

  const productListParams = parseParams(url, query, await filterTypes)
  const filteredCategoryUid = productListParams && productListParams.filters.category_uid?.in?.[0]

  const category = categoryPage.then((res) => res.data?.categories?.items?.[0])
  const waitForSiblings = appendSiblingsAsChildren(category, staticClient)
  let categoryUid = filteredCategoryUid
  if (!categoryUid) {
    categoryUid = (await category)?.uid ?? ''
    if (productListParams) productListParams.filters.category_uid = { in: [categoryUid] }
  }

  const pages = hygraphPageContent(staticClient, url, category)
  const hasCategory = !!productListParams && categoryUid

  const filters =
    hasCategory && hasUserFilterActive(productListParams)
      ? staticClient.query({
          query: ProductFiltersDocument,
          variables: categoryDefaultsToProductListFilters(
            await productListApplyCategoryDefaults(productListParams, (await conf).data, category),
          ),
        })
      : undefined

  const products = hasCategory
    ? staticClient.query({
        query: ProductListDocument,
        variables: await productListApplyCategoryDefaults(
          productListParams,
          (await conf).data,
          category,
        ),
      })
    : undefined

  const hasPage = filteredCategoryUid ? false : ((await pages).data?.pages?.length ?? 0) > 0
  if (!(await category)?.uid && !hasPage)
    return (
      (await redirectProductUrl(staticClient, url, locale)) ??
      redirectOrNotFound(staticClient, conf, params, locale)
    )

  if ((await products)?.error) {
    const totalPages = (await filters)?.data?.filters?.page_info?.total_pages ?? 0
    if (productListParams?.currentPage && productListParams.currentPage > totalPages) {
      const to = productListLink({ ...productListParams, currentPage: totalPages })
      return redirectTo(to, false, locale)
    }

    return { notFound: true, revalidate: revalidate() }
  }

  const { category_url_path, category_name } = findParentBreadcrumbItem(await category) ?? {}

  const up =
    category_url_path && category_name
      ? { href: `/${category_url_path}`, title: category_name }
      : homeUp

  await waitForSiblings
  const result = {
    props: {
      ...(await categoryPage).data,
      ...(await products)?.data,
      ...(await pages).data,
      ...(await filters)?.data,
      ...(await layout).data,
      filterTypes: await filterTypes,
      params: productListParams,
      apolloState: await conf.then(() => client.cache.extract()),
      up,
    },
    revalidate: revalidate(),
  }
  flushMeasurePerf()
  return result
}
