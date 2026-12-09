import { FormPersist, TextFieldElement, useFormCompose } from '@graphcommerce/ecommerce-ui'
import { useFormGqlMutationCart } from '@graphcommerce/magento-cart'
import type { PaymentOptionsProps } from '@graphcommerce/magento-cart-payment-method'
import {
  assertOrderPlaced,
  throwGenericPlaceOrderError,
} from '@graphcommerce/magento-cart-payment-method'
import { FormRow } from '@graphcommerce/next-ui'
import { useRouter } from 'next/router'
import { adyenReturnUrl, useAdyenCartLock } from '../../hooks/useAdyenCartLock'
import { useAdyenPaymentMethod } from '../../hooks/useAdyenPaymentMethod'
import { adyenFailedResultCode } from '../AdyenPaymentHandler/AdyenPaymentHandler'
import type {
  AdyenPaymentOptionsAndPlaceOrderMutation,
  AdyenPaymentOptionsAndPlaceOrderMutationVariables,
} from './AdyenPaymentOptionsAndPlaceOrder.gql'
import { AdyenPaymentOptionsAndPlaceOrderDocument } from './AdyenPaymentOptionsAndPlaceOrder.gql'

/** Places the order and sends the customer to the payment page of Adyen. */
export function AdyenPaymentOptionsAndPlaceOrder(props: PaymentOptionsProps) {
  const { code, step, child } = props

  const conf = useAdyenPaymentMethod(child)

  const [, lock] = useAdyenCartLock()
  const { push } = useRouter()

  const form = useFormGqlMutationCart<
    AdyenPaymentOptionsAndPlaceOrderMutation,
    AdyenPaymentOptionsAndPlaceOrderMutationVariables & { issuer?: string }
  >(AdyenPaymentOptionsAndPlaceOrderDocument, {
    onBeforeSubmit: (vars) => {
      adyenFailedResultCode(undefined)
      return {
        ...vars,
        stateData: JSON.stringify({
          paymentMethod: { type: child, issuer: vars.issuer },
          clientStateDataIndicator: true,
        }),
        paymentMethod: {
          code,
          adyen_additional_data: { returnUrl: adyenReturnUrl(vars.cartId, code) },
        },
      }
    },
    onComplete: async (result) => {
      assertOrderPlaced(result)
      const { order_number: merchantReference, adyen_payment_status: status } =
        result.data.placeOrder.order

      const url = status?.action ? (JSON.parse(status.action) as { url?: string }).url : undefined

      if (!url) {
        console.error(
          `Adyen: Order ${merchantReference} is placed with result ${status?.resultCode}, but Adyen returned no redirect URL.`,
        )
        throwGenericPlaceOrderError()
      }

      await lock({ method: code, adyen: '1', merchantReference })
      await push(url)
    },
  })

  const { handleSubmit, control, formState } = form

  const submit = handleSubmit(() => {})

  const key = `PaymentMethodOptions_${code}${child}`

  useFormCompose({ form, step, submit, key })

  if (!conf?.issuers?.length || child === 'ideal') return <form onSubmit={submit} noValidate />

  return (
    <form key={key} onSubmit={submit} noValidate>
      <FormRow>
        <TextFieldElement
          control={control}
          name='issuer'
          defaultValue=''
          rules={{
            required: { value: true, message: 'Please provide an issuer' },
          }}
          variant='outlined'
          color='secondary'
          select
          SelectProps={{ native: true, displayEmpty: true }}
          error={formState.isSubmitted && !!formState.errors.issuer}
          helperText={formState.isSubmitted && formState.errors.issuer?.message}
          label={conf.name}
          required
        >
          <option value='' />
          {conf.issuers.map((issuer) => {
            if (!issuer?.id || !issuer.name) return null

            return (
              <option key={issuer.id} value={issuer.id}>
                {issuer.name}
              </option>
            )
          })}
        </TextFieldElement>
      </FormRow>
      <FormPersist form={form} name={key} persist={['issuer']} storage='localStorage' />
    </form>
  )
}
