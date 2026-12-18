import type { ParsedUrlQuery } from 'querystring'
import type { ApolloClient } from '@graphcommerce/graphql'
import { flushMeasurePerf } from '@graphcommerce/graphql'
import type { ProductInterfaceResolvers } from '@graphcommerce/graphql-mesh'
import fragments from '@graphcommerce/graphql/generated/fragments.json'
import { productRoute } from '@graphcommerce/next-config/config'
import { isTypename, nonNullable, revalidate, storefrontConfig } from '@graphcommerce/next-ui'
import type { Redirect } from 'next'
import type { HandleRedirectQuery, StoreConfigQuery } from '../graphql'
import { HandleRedirectDocument } from '../graphql'
import { defaultLocale } from './localeToStore'

export type RedirectOr404Return = Promise<
  | { redirect: Redirect; revalidate?: number | boolean }
  | { notFound: true; revalidate?: number | boolean }
>

type ProductTypes = NonNullable<Awaited<ReturnType<ProductInterfaceResolvers['__resolveType']>>>
const productInterfaceTypes = fragments.possibleTypes.ProductInterface as ProductTypes[]

const notFound = (from: string, reason: string) => {
  flushMeasurePerf()
  console.info(`[redirectOrNotFound: /${from}] ${reason}`)
  return { notFound: true, revalidate: revalidate() } as const
}

const urlPrefix = (locale?: string) => {
  const localeHasDomain = Boolean(storefrontConfig(locale)?.domain)
  return localeHasDomain || locale === defaultLocale() ? '' : `/${locale}`
}

export const redirectTo = (
  to: string,
  permanent: boolean,
  locale?: string,
): { redirect: Redirect; revalidate?: number | boolean } => {
  console.info(
    `[redirectTo]: ${permanent ? 'Permanent' : 'Temporary'} redirect to ${urlPrefix(locale)}${to}`,
  )
  return {
    redirect: { destination: `${urlPrefix(locale)}${to}`, permanent },
    revalidate: revalidate(),
  }
}

const redirect = (from: string, to: string, permanent: boolean, locale?: string) => {
  const localeHasDomain = Boolean(storefrontConfig(locale)?.domain)
  const prefix = localeHasDomain || locale === defaultLocale() ? '' : `/${locale}`
  const destination = `${prefix}${to}`

  flushMeasurePerf()

  console.info(
    `[redirectOrNotFound: ${prefix ? `/${prefix}` : ''}/${from}] ${
      permanent ? 'Permanent' : 'Temporary'
    } redirect to ${destination}`,
  )
  if (process.env.NODE_ENV === 'development') {
    // eslint-disable-next-line no-param-reassign
    permanent = false
  }

  return { redirect: { destination, permanent }, revalidate: revalidate() }
}

export async function redirectOrNotFound(
  client: ApolloClient,
  config:
    | Promise<ApolloClient.QueryResult<StoreConfigQuery>>
    | ApolloClient.QueryResult<StoreConfigQuery>,
  params?: ParsedUrlQuery,
  locale?: string,
): RedirectOr404Return {
  // Create a URL from the params provided.
  const from = Object.values(params ?? {})
    .map((v) => (Array.isArray(v) ? v.join('/') : v))
    .join('/')

  try {
    // Get the configured suffixes from the store config
    const configResult = await config
    const { product_url_suffix, category_url_suffix } = configResult.data?.storeConfig ?? {}

    const candidates = new Set([from])

    // If the incomming URL contains a suffix, we check if the URL without the suffix exists
    // if the incomming URL does not contain a suffix, we check if the URL with the suffix exists
    const suffixes = [product_url_suffix, category_url_suffix].filter(nonNullable)
    suffixes.forEach((suffix) => {
      candidates.add(from.endsWith(suffix) ? from.slice(0, -suffix.length) : `${from}${suffix}`)
    })

    // Handle the case where we transition from using the default .html suffix, to not using one
    if (from.endsWith('.html')) {
      candidates.add(from.slice(0, -'.html'.length))
    }

    const routePromises = [...candidates].filter(Boolean).map(
      async (url) =>
        (
          await client.query({
            query: HandleRedirectDocument,
            variables: { url },
            fetchPolicy: 'no-cache',
          })
        ).data,
    )

    const routeDataArray = (await Promise.all(routePromises)).filter(nonNullable)

    const routeData: HandleRedirectQuery = Object.assign(
      {},
      ...routeDataArray.map((result) => {
        if (!result.route) delete result.route
        return result
      }),
    )
    if (!routeData?.route)
      return notFound(
        from,
        `no redirect candidates found for these paths: ${[...candidates.values()].join(',')}`,
      )

    const redirectUrl =
      routeData?.route?.relative_url && routeData?.route?.relative_url !== from
        ? routeData.route.relative_url
        : undefined

    // For implicit redirects, always use permanent, otherwise use the given redirect type
    const permanent = !routeData.route?.redirect_code || routeData.route?.redirect_code === 301

    if (redirectUrl) {
      const productPath = `${productRoute ?? '/p/'}${redirectUrl}`
      return isTypename(routeData.route, productInterfaceTypes)
        ? redirect(from, productPath, permanent, locale)
        : redirect(from, `/${redirectUrl}`, permanent, locale)
    }

    return notFound(from, 'Route found, but no redirect URL')
  } catch (e) {
    if (e instanceof Error) {
      return notFound(from, `Error while redirecting: ${e.message}`)
    }
    console.info(e)
    return notFound(from, 'Error while redirecting')
  }
}

/**
 * Redirects a URL that Magento resolves as a product, such as an old Magento product URL, to the
 * product page. Call it in the catch-all page only: on the product page the redirect goes to the
 * page itself.
 */
export async function redirectProductUrl(client: ApolloClient, url: string, locale?: string) {
  const { route } =
    (await client.query({ query: HandleRedirectDocument, variables: { url } })).data ?? {}
  if (!route || route.redirect_code || !isTypename(route, productInterfaceTypes) || !route.url_key)
    return undefined

  return redirectTo(`${productRoute ?? '/p/'}${route.url_key}`, true, locale)
}
