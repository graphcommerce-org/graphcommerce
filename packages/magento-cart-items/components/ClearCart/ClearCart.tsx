import { ApolloCartErrorAlert, useFormGqlMutationCart } from '@graphcommerce/magento-cart'
import { magentoVersion } from '@graphcommerce/next-config/config'
import type { ButtonProps } from '@graphcommerce/next-ui'
import { Button, FullPageMessage, iconBin, IconSvg, nonNullable } from '@graphcommerce/next-ui'
import type { UseFormGraphQlOptions } from '@graphcommerce/react-hook-form'
import { Trans } from '@lingui/react/macro'
import { Alert, Box, Dialog } from '@mui/material'
import { useId, useState } from 'react'
import type { CartItemsFragment } from '../../Api/CartItems.gql'
import type { ClearCartMutation, ClearCartMutationVariables } from './ClearCart.gql'
import { ClearCartDocument } from './ClearCart.gql'

export type ClearCartProps = UseFormGraphQlOptions<ClearCartMutation, ClearCartMutationVariables> &
  Pick<ButtonProps, 'sx'> & {
    cart?: CartItemsFragment | null
    buttonProps?: Omit<ButtonProps, 'onClick' | 'sx'>
  }

/** Renders from Magento 2.4.9, the first version with the `clearCart` mutation. */
export function ClearCart(props: ClearCartProps) {
  const { cart, sx, buttonProps, ...formOptions } = props

  const [state, setState] = useState<'closed' | 'open' | 'submitted'>('closed')
  const titleId = useId()
  const descriptionId = useId()

  const { handleSubmit, formState, error, data } = useFormGqlMutationCart(ClearCartDocument, {
    ...formOptions,
    onComplete: (result, variables, form) => {
      if (!result.errors && !result.data?.clearCart?.errors?.length) setState('closed')
      return formOptions.onComplete?.(result, variables, form)
    },
  })

  if (magentoVersion < 249 || !cart?.items?.length) return null

  return (
    <>
      <Button
        variant='inline'
        color='secondary'
        startIcon={<IconSvg src={iconBin} />}
        {...buttonProps}
        sx={sx}
        onClick={() => setState('open')}
      >
        <Trans>Clear cart</Trans>
      </Button>
      <Dialog
        open={state !== 'closed'}
        onClose={() => !formState.isSubmitting && setState('closed')}
        fullWidth
        slotProps={{ paper: { sx: { outline: 'none' } } }}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
      >
        <Box
          component='form'
          noValidate
          onSubmit={(e) => {
            setState('submitted')
            return handleSubmit(() => {})(e)
          }}
        >
          <FullPageMessage
            disableMargin
            icon={<IconSvg src={iconBin} size='xl' />}
            title={
              <span id={titleId}>
                <Trans>Remove all products from your cart?</Trans>
              </span>
            }
            button={
              <Button
                type='submit'
                variant='pill'
                color='error'
                size='large'
                loading={formState.isSubmitting}
                sx={{ color: 'white', bgcolor: 'error.main' }}
              >
                <Trans>Clear cart</Trans>
              </Button>
            }
            altButton={
              <Button disabled={formState.isSubmitting} onClick={() => setState('closed')}>
                <Trans>Cancel</Trans>
              </Button>
            }
          >
            <span id={descriptionId}>
              <Trans>You cannot undo this action.</Trans>
            </span>
            {state === 'submitted' && (error || data?.clearCart?.errors?.length) ? (
              <Box sx={{ mt: 2, textAlign: 'left' }}>
                {data?.clearCart?.errors?.filter(nonNullable).map((e) => (
                  <Alert key={e.message} severity='error' sx={{ mt: 0.5 }}>
                    {e.message}
                  </Alert>
                ))}
                <ApolloCartErrorAlert error={error} />
              </Box>
            ) : null}
          </FullPageMessage>
        </Box>
      </Dialog>
    </>
  )
}
