import type { ApolloClient } from '@graphcommerce/graphql'
import { describe, expect, it, vi } from 'vitest'
import { defaultConfigurableOptionsSelection } from './defaultConfigurableOptionsSelection'

vi.mock(import('@graphcommerce/next-config/config'), async (importOriginal) => ({
  ...(await importOriginal()),
  configurableVariantForSimple: true,
}))

describe('defaultConfigurableOptionsSelection', () => {
  it('orders the selected options by the position of the configurable options', async () => {
    const client = { query: vi.fn() }
    const query = {
      products: {
        items: [
          { __typename: 'SimpleProduct', uid: 'shirt-red-m', url_key: 'shirt-red-m' },
          {
            __typename: 'ConfigurableProduct',
            uid: 'shirt',
            url_key: 'shirt',
            configurable_options: [
              { attribute_code: 'size', position: 1 },
              { attribute_code: 'color', position: 0 },
            ],
            variants: [
              {
                attributes: [
                  { code: 'size', uid: 'size-m' },
                  { code: 'color', uid: 'color-red' },
                ],
                product: { uid: 'shirt-red-m' },
              },
            ],
          },
        ],
      },
    } as Parameters<typeof defaultConfigurableOptionsSelection>[2]

    const result = await defaultConfigurableOptionsSelection(
      'shirt-red-m',
      client as unknown as ApolloClient,
      query,
    )

    expect(result.defaultValues).toEqual({
      cartItems: [{ selected_options: ['color-red', 'size-m'] }],
    })
    expect(client.query).toHaveBeenCalledWith(
      expect.objectContaining({
        variables: { urlKey: 'shirt', selectedOptions: ['color-red', 'size-m'] },
      }),
    )
  })
})
