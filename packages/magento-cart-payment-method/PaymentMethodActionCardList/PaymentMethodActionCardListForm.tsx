import type { ActionCardItemRenderProps } from '@graphcommerce/ecommerce-ui'
import { ActionCardListForm } from '@graphcommerce/ecommerce-ui'
import type { ActionCardProps } from '@graphcommerce/next-ui'
import { ActionCard, Button, FormDiv, sxx } from '@graphcommerce/next-ui'
import type { UseFormComposeOptions } from '@graphcommerce/react-hook-form'
import { FormPersist, useForm, useFormCompose, useWatch } from '@graphcommerce/react-hook-form'
import { t } from '@lingui/core/macro'
import { Trans } from '@lingui/react/macro'
import type { SxProps, Theme } from '@mui/material'
import { useEffect } from 'react'
import type { PaymentOptionsProps } from '../Api/PaymentMethod'
import { useCartLock } from '../hooks'
import { usePaymentMethodContext } from '../PaymentMethodContext/paymentMethodContextType'

function PaymentMethodActionCard(
  props: ActionCardItemRenderProps<PaymentOptionsProps> & {
    sx?: SxProps<Theme>
  },
) {
  const { onReset, code, step, child, Container, sx = [], ...rest } = props
  const { selectedMethod, selectedModule, modules } = usePaymentMethodContext()

  const selectedAndOptions =
    selectedMethod?.code === code &&
    selectedMethod.child === child &&
    selectedModule?.PaymentOptions

  const Card = modules[code]?.PaymentActionCard ?? ActionCard

  return (
    <Card
      code={code}
      child={child}
      sx={sxx(
        {
          '& .ActionCard-title': { typography: 'h6' },
          '& .ActionCard-details': { lineHeight: 1.5 },
          // Each title starts after an icon column of 50px, also in a card without an icon.
          '& .ActionCard-image': {
            boxSizing: 'content-box',
            width: '50px',
            justifyContent: 'center',
          },
          '& .ActionCard-rootInner:not(.image)': { pl: '65px' },
          '& .ActionCard-image svg, .ActionCard-image img': { width: '32px', height: '32px' },
        },
        sx,
      )}
      action={
        <Button disableRipple variant='inline' color='secondary' tabIndex={-1}>
          <Trans>Select</Trans>
        </Button>
      }
      reset={
        <Button disableRipple variant='inline' color='secondary' onClick={onReset}>
          <Trans>Change</Trans>
        </Button>
      }
      after={
        selectedAndOptions && (
          <selectedModule.PaymentOptions {...selectedMethod} step={step} Container={Container} />
        )
      }
      {...rest}
    />
  )
}

export type PaymentMethodActionCardListFormProps = Pick<UseFormComposeOptions, 'step'>

export function PaymentMethodActionCardListForm(props: PaymentMethodActionCardListFormProps) {
  const { step } = props
  const { methods, selectedMethod, setSelectedMethod, setSelectedModule, modules } =
    usePaymentMethodContext()

  const [lockState] = useCartLock()

  type FormFields = { code: string | null; paymentMethod?: string }
  const form = useForm<FormFields>({})

  const { control, handleSubmit, setValue } = form
  const submit = handleSubmit(() => {})

  const paymentMethod = useWatch({ control, name: 'paymentMethod' })

  useEffect(() => {
    if (lockState.method) setValue('code', lockState.method)
  }, [lockState.method, setValue])

  useFormCompose({ form, step: 1, submit, key: 'PaymentMethodActionCardList' })

  // todo: Do not useEffect to set value, usePaymentMethodContext should calculate these values.
  useEffect(() => {
    const [code, child] = paymentMethod?.split('___') ?? ['']
    if (code === selectedMethod?.code) return

    const foundMethod = methods.find(
      (method) => method.code === code && (!child || method.child === child),
    )
    if (foundMethod && !modules?.[foundMethod?.code ?? '']) {
      console.error(`No PaymentModule found for method ${foundMethod.code}`)
    }
    setSelectedMethod(foundMethod)
    setSelectedModule(modules?.[foundMethod?.code ?? ''])
  }, [methods, modules, paymentMethod, selectedMethod?.code, setSelectedMethod, setSelectedModule])

  useEffect(() => {
    if (selectedMethod?.code) setValue('code', selectedMethod.code)
  }, [selectedMethod?.code, setValue])

  if (!methods || methods.length < 1) return null

  return (
    <>
      <ActionCardListForm<PaymentOptionsProps & ActionCardProps, FormFields>
        control={control}
        name='paymentMethod'
        errorMessage={t`Please select a payment method`}
        collapse
        size='large'
        color='secondary'
        required
        items={methods.map((method) => ({
          ...method,
          value: `${method.code}___${method.child}`,
          step,
          Container: FormDiv,
          disabled: !modules?.[method.code ?? ''],
        }))}
        render={PaymentMethodActionCard}
      />
      <FormPersist form={form} name='PaymentMethodActionCardList' />
    </>
  )
}
