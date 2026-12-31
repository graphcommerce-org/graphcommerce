import { expect, it, vi } from 'vitest'
import { defaultConfigurableOptionsSelection } from './defaultConfigurableOptionsSelection'

vi.mock(import('@graphcommerce/next-config/config'), async (importOriginal) => ({
  ...(await importOriginal()),
  configurableVariantForSimple: true,
}))

type Args = Parameters<typeof defaultConfigurableOptionsSelection>

it('gives each selected option the index of its field', async () => {
  const query = vi.fn().mockResolvedValue({})

  const result = await defaultConfigurableOptionsSelection(
    'flag-netherlands-small',
    { query } as unknown as Args[1],
    {
      products: {
        items: [
          { __typename: 'SimpleProduct', uid: 'simple', url_key: 'flag-netherlands-small' },
          {
            __typename: 'ConfigurableProduct',
            uid: 'configurable',
            url_key: 'flag',
            configurable_options: [
              { attribute_code: 'size', label: 'Size', position: 1, values: [] },
              { attribute_code: 'country', label: 'Country', position: 0, values: [] },
            ],
            variants: [
              {
                product: { uid: 'simple' },
                attributes: [
                  { code: 'size', uid: 'small' },
                  { code: 'country', uid: 'netherlands' },
                ],
              },
            ],
          },
        ],
      },
    } as unknown as Args[2],
  )

  expect(result.defaultValues).toEqual({
    cartItems: [{ selected_options: ['netherlands', 'small'] }],
  })
  expect(query.mock.calls[0][0].variables).toEqual({
    urlKey: 'flag',
    selectedOptions: ['netherlands', 'small'],
  })
})
