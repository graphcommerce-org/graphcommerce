import { makeVar, useLazyQuery, useMutation, useReactiveVar } from '@graphcommerce/graphql'
import { useCurrentCartId } from '@graphcommerce/magento-cart'
import { usePaymentMethodContext } from '@graphcommerce/magento-cart-payment-method'
import { ErrorSnackbar } from '@graphcommerce/next-ui'
import { Trans } from '@lingui/react/macro'
import { useEffect } from 'react'
import { useAdyenCartLock } from '../../hooks/useAdyenCartLock'
import { AdyenPaymentDetailsDocument } from './AdyenPaymentDetails.gql'
import { AdyenPaymentStatusDocument } from './AdyenPaymentStatus.gql'

// The payment page mounts the handler again after the unlock of the cart.
const failedResultCode = makeVar<string | undefined>(undefined)

/** Finishes the payment when the customer comes back from the payment page of Adyen. */
export function AdyenPaymentHandler() {
  const [lockStatus, , unlock] = useAdyenCartLock()
  const { onSuccess } = usePaymentMethodContext()
  const { currentCartId } = useCurrentCartId()
  // The return URL holds the cart id, for a customer that comes back in a different browser.
  const cartId = lockStatus.cart_id ?? currentCartId

  const [getDetails, { called }] = useMutation(AdyenPaymentDetailsDocument, { errorPolicy: 'all' })
  const [getStatus] = useLazyQuery(AdyenPaymentStatusDocument, {
    fetchPolicy: 'network-only',
    errorPolicy: 'all',
  })

  const resultCode = useReactiveVar(failedResultCode)

  const { adyen, merchantReference, redirectResult, justLocked } = lockStatus

  useEffect(() => {
    if (adyen !== '1' || !merchantReference || !cartId || justLocked || called) return
    ;(async () => {
      const details = await getDetails({
        variables: {
          cartId,
          payload: JSON.stringify({ orderId: merchantReference, details: { redirectResult } }),
        },
      })

      let status = details.data?.adyenPaymentDetails

      // Adyen accepts a redirectResult one time. A page without redirectResult is a customer that came back with the back button.
      if (details.error) {
        const result = await getStatus({
          variables: { cartId, orderNumber: merchantReference },
        })
        status = result.data?.adyenPaymentStatus
      }

      // Adyen confirms a Pending or Received payment later with a webhook.
      if (['Authorised', 'Pending', 'Received'].includes(status?.resultCode ?? '')) {
        failedResultCode(undefined)
        await onSuccess(merchantReference)
        return
      }

      failedResultCode(status?.resultCode ?? 'Error')
      await unlock({ adyen: null, merchantReference: null, redirectResult: null })
    })()
  }, [
    adyen,
    called,
    cartId,
    getDetails,
    getStatus,
    justLocked,
    merchantReference,
    onSuccess,
    redirectResult,
    unlock,
  ])

  if (!resultCode) return null

  if (resultCode === 'RedirectShopper' || resultCode === 'Cancelled') {
    return (
      <ErrorSnackbar open>
        <Trans>
          The payment hasn&apos;t completed, please try again or select a different payment method.
        </Trans>
      </ErrorSnackbar>
    )
  }

  if (resultCode === 'Refused') {
    return (
      <ErrorSnackbar open>
        <Trans>
          The payment is refused, please try again or select a different payment method.
        </Trans>
      </ErrorSnackbar>
    )
  }

  return (
    <ErrorSnackbar open>
      <Trans>
        We can not process your payment, we received an unsupported status &quot;
        <strong>{resultCode}</strong>&quot;. Please try again or select a different payment method.
      </Trans>
    </ErrorSnackbar>
  )
}
