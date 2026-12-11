import { RemoveItemFromCartDocument } from '@graphcommerce/magento-cart-items'
import { PaymentMethodOptionsNoopDocument } from '@graphcommerce/magento-cart-payment-method'
import type { DocumentNode, SelectionSetNode } from 'graphql'
import { Kind } from 'graphql'
import { expect, it } from 'vitest'

function cartItemFields(document: DocumentNode) {
  const fields = new Set<string>()

  const walk = (selectionSet: SelectionSetNode | undefined, path: string[]) => {
    selectionSet?.selections.forEach((selection) => {
      if (selection.kind === Kind.INLINE_FRAGMENT) walk(selection.selectionSet, path)
      if (selection.kind !== Kind.FIELD) return

      const fieldPath = [...path, selection.name.value]
      const items = fieldPath.findIndex(
        (name, i) => name === 'items' && fieldPath[i - 1] === 'cart',
      )
      if (items >= 0) fields.add(fieldPath.slice(items).join('.'))
      walk(selection.selectionSet, fieldPath)
    })
  }

  document.definitions.forEach((definition) => {
    if (definition.kind === Kind.OPERATION_DEFINITION) walk(definition.selectionSet, [])
  })
  return fields
}

it('writes the cart items of a payment method response with all fields of CartItems', () => {
  // Cart_AddPaymentInfo adds the cart items to this response. The success page renders them from the cache.
  const written = cartItemFields(PaymentMethodOptionsNoopDocument)
  const missing = [...cartItemFields(RemoveItemFromCartDocument)].filter((f) => !written.has(f))

  expect(missing).toEqual([])
})
