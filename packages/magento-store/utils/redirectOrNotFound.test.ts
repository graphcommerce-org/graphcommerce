import type { ApolloClient } from '@graphcommerce/graphql'
import { describe, expect, it } from 'vitest'
import type { HandleRedirectQuery } from '../graphql'
import { defaultLocale } from './localeToStore'
import { redirectProductUrl } from './redirectOrNotFound'

const clientWithRoute = (route: HandleRedirectQuery['route']) =>
  ({ query: async () => ({ data: { route } }) }) as unknown as ApolloClient

const product = {
  __typename: 'SimpleProduct',
  uid: 'MQ==',
  url_key: 'menta-sock',
  relative_url: 'menta-sock.html',
  redirect_code: 0,
} as const

describe('redirectProductUrl', () => {
  it('redirects a product URL with a product_url_suffix to the url_key', async () => {
    const result = await redirectProductUrl(
      clientWithRoute(product),
      'menta-sock.html',
      defaultLocale(),
    )
    expect(result?.redirect).toEqual({ destination: '/p/menta-sock', permanent: true })
  })

  it.each<HandleRedirectQuery['route']>([
    { ...product, relative_url: 'new-sock.html', redirect_code: 301 },
    { __typename: 'CategoryTree', uid: 'Mg==', url_key: 'socks', redirect_code: 0 },
    null,
  ])('returns undefined for %o', async (route) => {
    expect(
      await redirectProductUrl(clientWithRoute(route), 'sock', defaultLocale()),
    ).toBeUndefined()
  })
})
