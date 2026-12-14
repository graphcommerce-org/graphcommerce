import { useFormCompose } from '@graphcommerce/ecommerce-ui'
import { CombinedGraphQLErrors, useMutation, useQuery } from '@graphcommerce/graphql'
import {
  GetBillingAddressDocument,
  useCartQuery,
  useCurrentCartId,
  useFormGqlMutationCart,
} from '@graphcommerce/magento-cart'
import type {
  PaymentButtonProps,
  PaymentOptionsProps,
} from '@graphcommerce/magento-cart-payment-method'
import {
  assertOrderPlaced,
  usePaymentMethodContext,
} from '@graphcommerce/magento-cart-payment-method'
import { StoreConfigDocument } from '@graphcommerce/magento-store'
import { LinkOrButton } from '@graphcommerce/next-ui'
import type { CoreConfiguration, PaymentData, SubmitActions, UIElement } from '@adyen/adyen-web'
import {
  AdyenCheckout,
  ApplePay,
  Bancontact,
  Card,
  GooglePay,
  PayPal,
  SepaDirectDebit,
} from '@adyen/adyen-web'
import { t } from '@lingui/core/macro'
import { Trans } from '@lingui/react/macro'
import { Alert, Box, useEventCallback } from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import { adyenReturnUrl, useAdyenCartLock } from '../../hooks/useAdyenCartLock'
import { UseAdyenPaymentMethodsDocument } from '../../hooks/UseAdyenPaymentMethods.gql'
import { AdyenPaymentDetailsDocument } from '../AdyenPaymentHandler/AdyenPaymentDetails.gql'
import { adyenFailedResultCode } from '../AdyenPaymentHandler/AdyenPaymentHandler'
import { AdyenPaymentOptionsAndPlaceOrderDocument } from '../AdyenPaymentOptionsAndPlaceOrder/AdyenPaymentOptionsAndPlaceOrder.gql'
import '@adyen/adyen-web/styles/adyen.css'

/** Connects the pay button of the checkout with the Adyen component of the selected method. */
const checkout: {
  /** Submits all forms of the checkout. */
  submitForms?: () => Promise<void>
  /** Starts the payment in the Adyen component. */
  pay?: () => void
} = {}

const paymentError = (message: string) => new CombinedGraphQLErrors({ errors: [{ message }] })

/**
 * The pay button of the checkout for a method with an Adyen component. PayPal shows its own
 * buttons.
 */
export function AdyenComponentPaymentButton(props: PaymentButtonProps) {
  const { buttonProps, child } = props

  useEffect(() => {
    // The checkout passes the submit of all its forms as `onClick`.
    checkout.submitForms = buttonProps.onClick as unknown as () => Promise<void>
  })

  if (child === 'paypal') return null
  return <LinkOrButton {...buttonProps} onClick={() => checkout.pay?.()} />
}

/**
 * Shows the Adyen component of a card, SEPA Direct Debit, Apple Pay, Google Pay or PayPal, places
 * the order and handles 3D Secure on the page.
 */
export function AdyenComponentPaymentOptionsAndPlaceOrder(props: PaymentOptionsProps) {
  const { code, step, child } = props

  const storeConfig = useQuery(StoreConfigDocument).data?.storeConfig
  const methods = useCartQuery(UseAdyenPaymentMethodsDocument)
  const countryCode =
    useCartQuery(GetBillingAddressDocument).data?.cart?.billing_address?.country.code

  const { currentCartId } = useCurrentCartId()
  const [getDetails] = useMutation(AdyenPaymentDetailsDocument, { errorPolicy: 'all' })
  const [, lock] = useAdyenCartLock()
  const { onSuccess } = usePaymentMethodContext()

  const container = useRef<HTMLDivElement>(null)
  const component = useRef<UIElement | null>(null)

  /** The state of one payment. */
  const payment = useRef<{
    /** Opens the sheet of Apple Pay or Google Pay. */
    open?: () => void
    /** Stops Apple Pay or Google Pay before the sheet opens. */
    stop?: () => void
    data?: PaymentData
    /** Receives the payment data of Apple Pay or Google Pay when the customer confirms in the sheet. */
    receive?: (data?: PaymentData) => void
    /** Returns the answer of Magento to the Adyen component. */
    actions?: SubmitActions
    orderNumber?: string
    /** Receives the final result code of the payment. */
    finish?: (resultCode: string) => void
  }>({})

  // Ends the payment in the Adyen component: a form is invalid, Magento returned an error or the
  // component leaves the page.
  const reset = useEventCallback(() => {
    payment.current.stop?.()
    payment.current.actions?.reject()
    payment.current.receive?.(undefined)
    payment.current.finish?.('Cancelled')
    payment.current = {}
  })

  const submitForms = useEventCallback(async () => {
    await checkout.submitForms?.()
    reset()
  })

  // Apple Pay and Google Pay: the forms of the checkout are valid before the sheet opens.
  const onClick = useEventCallback((resolve: () => void, reject: () => void) => {
    if (payment.current.receive) {
      resolve()
      return
    }
    payment.current = { open: resolve, stop: reject }
    void submitForms()
  })

  const onSubmit = useEventCallback<NonNullable<CoreConfiguration['onSubmit']>>(
    (state, _, actions) => {
      payment.current.actions = actions
      if (payment.current.receive) {
        payment.current.receive(state.data)
        return
      }
      payment.current.data = state.data
      void submitForms()
    },
  )

  const onAdditionalDetails = useEventCallback<
    NonNullable<CoreConfiguration['onAdditionalDetails']>
  >(async (state, _, actions) => {
    const status = (
      await getDetails({
        variables: {
          cartId: currentCartId,
          payload: JSON.stringify({ orderId: payment.current.orderNumber, ...state.data }),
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
    async (resolve, _, redirect) => {
      const merchantReference = payment.current.orderNumber
      // The payment ends on the page of the bank.
      payment.current = {}
      await lock({ method: code, adyen: '1', merchantReference })
      if (redirect.method !== 'POST') {
        resolve()
        return
      }

      // The lock removes the Adyen component from the page, and with it the form of the redirect.
      const form = document.createElement('form')
      form.method = 'post'
      form.action = redirect.url
      Object.entries(redirect.data ?? {}).forEach(([name, value]) => {
        form.append(
          Object.assign(document.createElement('input'), {
            type: 'hidden',
            name,
            value: String(value),
          }),
        )
      })
      document.body.append(form)
      form.submit()
    },
  )

  const onError = useEventCallback<NonNullable<CoreConfiguration['onError']>>((error) => {
    // The customer closed the sheet or the popup of a wallet.
    if (error.name !== 'CANCEL') console.error(error)
    payment.current.receive?.(undefined)
    payment.current.finish?.('Error')
  })

  const adyen = methods.data?.adyenPaymentMethods
  // A string is a stable effect dependency.
  const paymentMethodsResponse =
    adyen?.paymentMethodsResponse && JSON.stringify(adyen.paymentMethodsResponse)
  const amount = adyen?.paymentMethodsExtraDetails?.find((extra) => extra?.type === child)
    ?.configuration?.amount
  const amountValue = amount?.value
  const currency = amount?.currency

  // The amount of Adyen follows the total of the cart.
  const total = methods.data?.cart?.prices?.grand_total?.value
  const { refetch } = methods
  useEffect(() => {
    if (total !== undefined) void refetch()
  }, [refetch, total])

  const clientKey = storeConfig?.adyen_demo_mode
    ? storeConfig.adyen_client_key_test
    : storeConfig?.adyen_client_key_live
  const region = storeConfig?.adyen_checkout_frontend_region
  const environment =
    !storeConfig?.adyen_demo_mode &&
    (region === 'au' || region === 'us' || region === 'in' || region === 'apse' || region === 'nea')
      ? (`live-${region}` as const)
      : storeConfig?.adyen_demo_mode
        ? 'test'
        : 'live'
  const locale = storeConfig?.locale ?? undefined
  const hasHolderName = !!storeConfig?.adyen_has_holder_name
  const holderNameRequired = !!storeConfig?.adyen_holder_name_required

  const [failed, setFailed] = useState(false)
  const unavailable = failed || (!!storeConfig && !clientKey)

  useEffect(() => {
    const node = container.current
    if (!node || !clientKey || !countryCode || !paymentMethodsResponse) return undefined

    let active = true
    AdyenCheckout({
      clientKey,
      environment,
      locale,
      countryCode,
      amount: amountValue && currency ? { value: amountValue, currency } : undefined,
      // The library reads the brands and the merchant ids of a method from the response.
      // GraphQL returns null for a field without a value, the library expects no field.
      paymentMethodsResponse: JSON.parse(paymentMethodsResponse, (_, value) => value ?? undefined),
      showPayButton: child === 'paypal',
      onSubmit,
      onAdditionalDetails,
      beforeRedirect,
      onPaymentCompleted: (data) => payment.current.finish?.(data.resultCode),
      onPaymentFailed: (data) => payment.current.finish?.(data?.resultCode ?? 'Error'),
      onError,
    })
      .then((core) => {
        if (!active) return
        const created =
          child === 'scheme'
            ? new Card(core, { hasHolderName, holderNameRequired })
            : child === 'bcmc'
              ? new Bancontact(core)
              : child === 'applepay'
                ? new ApplePay(core, { onClick })
                : child === 'googlepay'
                  ? new GooglePay(core, { onClick })
                  : child === 'paypal'
                    ? // The style replaces the default style of Adyen, which has a height of 50.
                      new PayPal(core, { style: { disableMaxWidth: true, height: 50 } })
                    : new SepaDirectDebit(core)
        component.current = created.mount(node)
        checkout.pay = () => created.submit()
      })
      .catch((error) => {
        console.error(error)
        if (active) setFailed(true)
      })

    return () => {
      active = false
      checkout.pay = undefined
      reset()
      component.current?.remove()
      component.current = null
    }
  }, [
    amountValue,
    beforeRedirect,
    child,
    clientKey,
    countryCode,
    currency,
    environment,
    hasHolderName,
    holderNameRequired,
    locale,
    onAdditionalDetails,
    onClick,
    onError,
    onSubmit,
    paymentMethodsResponse,
    reset,
  ])

  const form = useFormGqlMutationCart(AdyenPaymentOptionsAndPlaceOrderDocument, {
    onBeforeSubmit: async (vars) => {
      adyenFailedResultCode(undefined)
      const { open, data } = payment.current
      payment.current.open = undefined
      payment.current.stop = undefined

      // A pay button outside `PaymentMethodContextProvider` submits the forms without the
      // component.
      if (!open && !data) {
        if (!component.current)
          throw paymentError(
            t`This payment method is not available, please select a different payment method.`,
          )
        if (child === 'paypal') throw paymentError(t`Use the PayPal button to pay.`)
        if (!component.current.isValid) {
          component.current.showValidation()
          throw paymentError(t`Please check your payment details and try again.`)
        }
      }

      // Apple Pay and Google Pay return the payment data when the customer confirms in the sheet.
      const received =
        data ??
        (await new Promise<PaymentData | undefined>((resolve) => {
          payment.current.receive = resolve
          if (open) open()
          else component.current?.submit()
        }))

      if (!received)
        throw paymentError(
          t`The payment hasn't completed, please try again or select a different payment method.`,
        )

      const returnUrl = adyenReturnUrl(vars.cartId, code)
      return {
        ...vars,
        stateData: JSON.stringify(received),
        paymentMethod: {
          code,
          // Magento reads the return URL of a card from its own input field.
          ...(child === 'scheme'
            ? { adyen_additional_data_cc: { returnUrl } }
            : { adyen_additional_data: { returnUrl } }),
        },
      }
    },
    onComplete: async (result) => {
      assertOrderPlaced(result)
      const { order_number, adyen_payment_status: status } = result.data.placeOrder.order
      payment.current.orderNumber = order_number

      const { actions } = payment.current
      payment.current.actions = undefined

      // The Adyen component handles an action, such as 3D Secure or the popup of PayPal. A reset
      // during placeOrder removes `actions`: the result code of Magento is then the final result.
      const resultCode = actions
        ? await new Promise<string>((resolve) => {
            payment.current.finish = resolve
            actions.resolve({
              resultCode: status?.resultCode,
              action: status?.action ? JSON.parse(status.action) : undefined,
            } as Parameters<SubmitActions['resolve']>[0])
          })
        : (status?.resultCode ?? 'Error')

      // Adyen confirms a Pending or Received payment later with a webhook.
      if (!['Authorised', 'Pending', 'Received'].includes(resultCode)) {
        // The component shows the 3D Secure challenge until the reset.
        component.current?.update({})
        throw paymentError(
          resultCode === 'Refused'
            ? t`The payment is refused, please try again or select a different payment method.`
            : t`The payment hasn't completed, please try again or select a different payment method.`,
        )
      }

      await onSuccess(order_number)
    },
  })

  const handleSubmit = form.handleSubmit(() => {})
  const submit = useEventCallback(async (event?: React.BaseSyntheticEvent) => {
    await handleSubmit(event)
    reset()
    // The checkout reads the error of this form after React renders it.
    await new Promise((resolve) => {
      setTimeout(resolve)
    })
  })
  const key = `PaymentMethodOptions_${code}${child}`
  useFormCompose({ form, step, submit, key })

  return (
    <form key={key} onSubmit={submit} noValidate>
      {unavailable ? (
        <Alert severity='error'>
          <Trans>
            This payment method is not available, please select a different payment method.
          </Trans>
        </Alert>
      ) : (
        <Box ref={container} />
      )}
    </form>
  )
}
