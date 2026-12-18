import type { GetStoreConfigReturn } from '@graphcommerce/algolia-products'
import type {
  Algoliahit,
  AlgoliaProductHitAdditionalProperties,
  MeshContext,
  QuerycategoriesArgs,
  RequireFields,
  ResolverFn,
  ResolversParentTypes,
  ResolversTypes,
} from '@graphcommerce/graphql-mesh'

export type AlgoliaCategoryHitAddiotonalProperties = AlgoliaProductHitAdditionalProperties & {
  path: string
  url: string
  product_count: number
  meta_description: string
  meta_title: string
  level: number
}

function assertAdditional(
  _additional: unknown,
): _additional is AlgoliaCategoryHitAddiotonalProperties {
  return true
}

export type CategoriesItemsItem = NonNullable<
  Awaited<
    ReturnType<
      ResolverFn<
        ResolversTypes['CategoryResult'],
        ResolversParentTypes['Query'],
        MeshContext,
        RequireFields<QuerycategoriesArgs, 'pageSize' | 'currentPage'>
      >
    >
  >['items']
>[number]

function mapBreadcrumbs(algoliaPath: string) {
  // Remove the last item from the path, because it's the category itself
  const pathArray = algoliaPath.split(' / ').slice(0, -1)
  return pathArray.map((item) => ({
    category_name: item,
    category_uid: '0',
  }))
}

export function algoliaHitToMagentoCategory(
  hit: Algoliahit,
  storeConfig: GetStoreConfigReturn,
): CategoriesItemsItem {
  const { objectID, additionalProperties } = hit

  if (!assertAdditional(additionalProperties)) return null

  const basePath = storeConfig?.base_link_url ? new URL(storeConfig.base_link_url).pathname : '/'
  const path = new URL(additionalProperties.url).pathname.slice(basePath.length)
  const suffix = storeConfig?.category_url_suffix

  return {
    name: additionalProperties?.name,
    children: null,
    products: null,
    image: additionalProperties?.image_url,
    uid: objectID,
    redirect_code: 0,
    url_key: '',
    url_path: suffix && path.endsWith(suffix) ? path.slice(0, -suffix.length) : path,
    breadcrumbs: mapBreadcrumbs(additionalProperties?.path),
    product_count: additionalProperties?.product_count,
    meta_description: additionalProperties?.meta_description,
    meta_title: additionalProperties?.meta_title,
    level: additionalProperties?.level,
  }
}
