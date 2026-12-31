/* eslint-disable import/no-extraneous-dependencies */
import { expect, test } from '@playwright/test'

/**
 * Needs `configurableOptionDropdownAfter` below the value count of the option,
 * `configurableVariantValues.url` and `configurableVariantForSimple`.
 *
 * The defaults are the flag product of the m2-248 backend.
 */
const PRODUCT_URL = process.env.PRODUCT_URL ?? '/p/gc-configurable-flag'
const SIMPLE_URL = process.env.SIMPLE_URL ?? '/p/flag-netherlands-90-x-60-cm'
const OPTION = process.env.DROPDOWN_OPTION ?? 'Country'
const SEARCH = process.env.DROPDOWN_SEARCH ?? 'nether'
const VALUE = process.env.DROPDOWN_VALUE ?? 'Netherlands'
const CARD_VALUE = process.env.CARD_VALUE ?? '90 x 60 cm'

test.describe('configurable option dropdown', () => {
  test('a selected value changes the URL to the simple product', async ({ page }) => {
    await page.goto(PRODUCT_URL)

    const dropdown = page.getByRole('combobox', { name: OPTION })
    await dropdown.fill(SEARCH)
    await page.getByRole('option', { name: VALUE, exact: true }).click()
    await expect(dropdown).toHaveValue(VALUE)

    await page.getByRole('button', { name: CARD_VALUE }).click()
    await expect(page).toHaveURL(new RegExp(`${SIMPLE_URL}$`))

    await dropdown.hover()
    await page.getByRole('button', { name: 'Clear' }).click()
    await expect(dropdown).toHaveValue('')
    await expect(page).toHaveURL(new RegExp(`${PRODUCT_URL}$`))
  })

  test('the URL of a simple product shows its value', async ({ page }) => {
    const html = await (await page.request.get(SIMPLE_URL)).text()
    expect(html).toContain(`value="${VALUE}"`)

    await page.goto(SIMPLE_URL)
    await expect(page.getByRole('combobox', { name: OPTION })).toHaveValue(VALUE)
    await expect(page).toHaveURL(new RegExp(`${SIMPLE_URL}$`))

    await page.getByRole('button', { name: 'Add to Cart' }).click()
    await expect(page.getByText('has been added to your shopping cart')).toBeVisible({
      timeout: 60_000,
    })
  })
})
