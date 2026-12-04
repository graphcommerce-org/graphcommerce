import { useFormCompose } from '@graphcommerce/ecommerce-ui'
import { CombinedGraphQLErrors, useMutation, useQuery } from '@graphcommerce/graphql'
import {
  GetBillingAddressDocument,
  useCartQuery,
  useCurrentCartId,
  useFormGqlMutationCart,
} from '@graphcommerce/magento-cart'
import type { PaymentOptionsProps } from '@graphcommerce/magento-cart-payment-method'
import {
  assertOrderPlaced,
  usePaymentMethodContext,
} from '@graphcommerce/magento-cart-payment-method'
import { StoreConfigDocument } from '@graphcommerce/magento-store'
import { nonNullable } from '@graphcommerce/next-ui'
import type { CoreConfiguration, UIElement } from '@adyen/adyen-web'
import { t } from '@lingui/core/macro'
import { Box, useEventCallback } from '@mui/material'
import { useEffect, useRef } from 'react'
import { adyenReturnUrl, useAdyenCartLock } from '../../hooks/useAdyenCartLock'
import { useAdyenPaymentMethod } from '../../hooks/useAdyenPaymentMethod'
import { AdyenPaymentDetailsDocument } from '../AdyenPaymentHandler/AdyenPaymentDetails.gql'
import { AdyenPaymentOptionsAndPlaceOrderDocument } from '../AdyenPaymentOptionsAndPlaceOrder/AdyenPaymentOptionsAndPlaceOrder.gql'
import { AdyenCardPaymentOptionsAndPlaceOrderDocument } from './AdyenCardPaymentOptionsAndPlaceOrder.gql'
import '@adyen/adyen-web/styles/adyen.css'

/**
 * Shows the form of Adyen for a card or for SEPA Direct Debit, places the order and handles 3D
 * Secure on the page.
 */
export function AdyenFormPaymentOptionsAndPlaceOrder(props: PaymentOptionsProps) {
  const { code, step, child } = props

  const storeConfig = useQuery(StoreConfigDocument).data?.storeConfig
  const method = useAdyenPaymentMethod(child)
  const countryCode =
    useCartQuery(GetBillingAddressDocument).data?.cart?.billing_address?.country.code

  const { currentCartId } = useCurrentCartId()
  const [getDetails] = useMutation(AdyenPaymentDetailsDocument, { errorPolicy: 'all' })
  const [, lock] = useAdyenCartLock()
  const { onSuccess } = usePaymentMethodContext()

  const container = useRef<HTMLDivElement>(null)
  const component = useRef<UIElement | null>(null)
  const merchantReference = useRef('')
  /** Receives the result code of a payment that needed 3D Secure. */
  const finish = useRef<(resultCode: string) => void>(undefined)

  const onAdditionalDetails = useEventCallback<
    NonNullable<CoreConfiguration['onAdditionalDetails']>
  >(async (state, _, actions) => {
    const status = (
      await getDetails({
        variables: {
          cartId: currentCartId,
          payload: JSON.stringify({ orderId: merchantReference.current, ...state.data }),
        },
      })
    ).data?.adyenPaymentDetails

    if (!status?.resultCode) {
      actions.reject()
      return
    }

    actions.resolve({
      resultCode: status.resultCode,
      action: status.action ? JSON.parse(status.action) : undefined,
    } as Parameters<typeof actions.resolve>[0])
  })

  // The bank of the customer does 3D Secure on its own page.
  const beforeRedirect = useEventCallback<NonNullable<CoreConfiguration['beforeRedirect']>>(
    async (resolve) => {
      await lock({ method: code, adyen: '1', merchantReference: merchantReference.current })
      resolve()
    },
  )

  const clientKey = storeConfig?.adyen_demo_mode
    ? storeConfig.adyen_client_key_test
    : storeConfig?.adyen_client_key_live
  const region = storeConfig?.adyen_checkout_frontend_region
  const environment =
    !storeConfig?.adyen_demo_mode &&
    (region === 'au' || region === 'us' || region === 'in' || region === 'nea')
      ? (`live-${region}` as const)
      : storeConfig?.adyen_demo_mode
        ? 'test'
        : 'live'
  const locale = storeConfig?.locale ?? undefined
  const hasHolderName = !!storeConfig?.adyen_has_holder_name
  const holderNameRequired = !!storeConfig?.adyen_holder_name_required

  useEffect(() => {
    const node = container.current
    if (!node || !clientKey || !countryCode || !method) return undefined

    let active = true
    ;(async () => {
      const { AdyenCheckout, Card, SepaDirectDebit } = await import('@adyen/adyen-web')
      const checkout = await AdyenCheckout({
        clientKey,
        environment,
        locale,
        countryCode,
        showPayButton: false,
        onAdditionalDetails,
        beforeRedirect,
        onPaymentCompleted: (data) => finish.current?.(data.resultCode),
        onPaymentFailed: (data) => finish.current?.(data?.resultCode ?? 'Error'),
        onError: (error) => {
          console.error(error)
          finish.current?.('Error')
        },
      })

      if (!active) return
      component.current = (
        child === 'scheme'
          ? new Card(checkout, {
              brands: method.brands?.filter(nonNullable),
              hasHolderName,
              holderNameRequired,
            })
          : new SepaDirectDebit(checkout)
      ).mount(node)
    })().catch(console.error)

    return () => {
      active = false
      component.current?.remove()
      component.current = null
    }
  }, [
    beforeRedirect,
    child,
    clientKey,
    countryCode,
    environment,
    hasHolderName,
    holderNameRequired,
    locale,
    method,
    onAdditionalDetails,
  ])

  const form = useFormGqlMutationCart(
    // Magento reads the card data from its own input field.
    child === 'scheme'
      ? AdyenCardPaymentOptionsAndPlaceOrderDocument
      : AdyenPaymentOptionsAndPlaceOrderDocument,
    {
      onBeforeSubmit: (vars) => {
        if (!component.current?.isValid) {
          component.current?.showValidation()
          throw new CombinedGraphQLErrors({
            errors: [{ message: t`Please check your payment details and try again.` }],
          })
        }

        return {
          ...vars,
          code,
          stateData: JSON.stringify(component.current.data),
          returnUrl: adyenReturnUrl(vars.cartId, code),
        }
      },
      onComplete: async (result) => {
        assertOrderPlaced(result)
        const { order_number, adyen_payment_status: status } = result.data.placeOrder.order
        merchantReference.current = order_number

        const action = status?.action
        const resultCode = action
          ? await new Promise<string>((resolve) => {
              finish.current = resolve
              component.current?.handleAction(JSON.parse(action))
            })
          : status?.resultCode

        // Adyen confirms a Pending or Received payment later with a webhook.
        if (!['Authorised', 'Pending', 'Received'].includes(resultCode ?? '')) {
          // The component shows the 3D Secure challenge until the reset.
          component.current?.update({})
          throw new CombinedGraphQLErrors({
            errors: [
              {
                message:
                  resultCode === 'Refused'
                    ? t`The payment is refused, please try again or select a different payment method.`
                    : t`The payment hasn't completed, please try again or select a different payment method.`,
              },
            ],
          })
        }

        await onSuccess(merchantReference.current)
      },
    },
  )

  const submit = form.handleSubmit(() => {})
  const key = `PaymentMethodOptions_${code}${child}`
  useFormCompose({ form, step, submit, key })

  return (
    <form key={key} onSubmit={submit} noValidate>
      <Box ref={container} />
    </form>
  )
}
