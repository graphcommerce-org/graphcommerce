import {
  ApolloErrorSnackbar,
  CheckboxElement,
  EmailElement,
  NumberFieldElement,
  SelectElement,
  TextFieldElement,
} from '@graphcommerce/ecommerce-ui'
import { useLazyQuery, useQuery } from '@graphcommerce/graphql'
import { Button, Form, FormRow, MessageSnackbar } from '@graphcommerce/next-ui'
import { t } from '@lingui/core/macro'
import { Trans } from '@lingui/react/macro'
import type { SxProps, Theme } from '@mui/material'
import { Skeleton, Typography } from '@mui/material'
import { useRouter } from 'next/router'
import { useEffect, useMemo } from 'react'
import { SendplaneFileElement } from './SendplaneFileElement'
import { SendplaneFormDocument } from './SendplaneForm.gql'
import type { SendplaneFormFieldsFragment } from './SendplaneFormFields.gql'
import { useSendplaneForm } from './useSendplaneForm'

type SendplaneField = SendplaneFormFieldsFragment['fields'][number]

/**
 * The layout of a name and an address, per HTML autocomplete token of the field. The merchant sets
 * the token in the Sendplane dashboard, with the type Address or with Autofill. Two following
 * fields with the same `row` share a row; `width` is the grid column of the field in that row.
 */
const fieldLayout: Partial<Record<string, { row: string; width?: string }>> = {
  'given-name': { row: 'name' },
  'family-name': { row: 'name' },
  'postal-code': { row: 'city', width: '2fr' },
  'address-level2': { row: 'city', width: '3fr' },
}

const layoutOf = (field: SendplaneField) => fieldLayout[field.autocomplete ?? '']

export type SendplaneFormProps = {
  formId: string
  /**
   * The form from `SendplaneFormDocument`, fetched on the server. Without it, the browser fetches
   * the form.
   */
  sendplaneForm?: SendplaneFormFieldsFragment | null
  submitLabel?: React.ReactNode
  successMessage?: React.ReactNode
  /** The page that opens after a submit, in place of the success message. */
  redirectUrl?: string
  sx?: SxProps<Theme>
}

/**
 * A Sendplane form, rendered with the form elements of the shop, so it follows the theme and the
 * translations. The merchant defines the fields in the Sendplane dashboard. `?<field id>=<value>`
 * in the URL fills that field.
 */
export function SendplaneForm(props: SendplaneFormProps) {
  const { formId, sendplaneForm: serverForm, submitLabel, successMessage, redirectUrl, sx } = props
  const router = useRouter()

  const query = useQuery(SendplaneFormDocument, {
    variables: { id: formId },
    skip: Boolean(serverForm),
  })
  // A static page holds the fields of its last build. An error on a field that the page does not
  // hold fetches the current fields.
  const [fetchForm, fetched] = useLazyQuery(SendplaneFormDocument, { fetchPolicy: 'network-only' })

  // A failed fetch keeps the fields on the page.
  const sendplaneForm =
    (fetched.data ?? fetched.previousData)?.sendplaneForm ?? serverForm ?? query.data?.sendplaneForm
  const fields = useMemo(() => sendplaneForm?.fields ?? [], [sendplaneForm])

  const { form, submit, submitted, disabled } = useSendplaneForm(formId)
  const { control, formState, error, getValues, setValue } = form

  const outdated = Object.keys(formState.errors.fields ?? {}).some(
    (id) => !fields.some((field) => field.id === id),
  )
  useEffect(() => {
    if (outdated) fetchForm({ variables: { id: formId } }).catch(() => undefined)
  }, [outdated, fetchForm, formId])

  const { query: urlValues } = router
  const { isSubmitted } = formState
  useEffect(() => {
    fields.forEach((field) => {
      const value = urlValues[field.id]
      if (
        typeof value === 'string' &&
        field.type !== 'file' &&
        field.type !== 'checkbox' &&
        !getValues(`fields.${field.id}`)
      )
        // The URL values arrive after hydration. A submit before that moment set an error on the empty field.
        setValue(`fields.${field.id}`, value, { shouldValidate: isSubmitted })
    })
  }, [fields, urlValues, getValues, setValue, isSubmitted])

  useEffect(() => {
    if (submitted && redirectUrl) router.push(redirectUrl).catch(() => undefined)
  }, [submitted, redirectUrl, router])

  if (!sendplaneForm) {
    if (query.loading) return <Skeleton variant='rounded' height={300} />
    return (
      <Typography color='text.secondary'>
        <Trans>This form cannot be loaded. Try again later.</Trans>
      </Typography>
    )
  }

  const rows = fields.reduce<SendplaneField[][]>((result, field) => {
    const row = layoutOf(field)?.row
    const last = result[result.length - 1]
    if (row && last?.length === 1 && layoutOf(last[0])?.row === row) last.push(field)
    else result.push([field])
    return result
  }, [])

  return (
    <Form noValidate onSubmit={submit} sx={sx}>
      {rows.map((row) => {
        const widths = row.map((field) => layoutOf(field)?.width)
        return (
          <FormRow
            key={row[0].id}
            sx={{ gridTemplateColumns: widths.every(Boolean) ? widths.join(' ') : undefined }}
          >
            {row.map((field) => {
              if (field.type === 'checkbox') {
                return (
                  <CheckboxElement
                    key={field.id}
                    control={control}
                    name={`fields.${field.id}`}
                    label={field.label}
                    required={field.required}
                    disabled={disabled}
                  />
                )
              }

              if (field.type === 'file') {
                return (
                  <SendplaneFileElement
                    key={field.id}
                    formId={formId}
                    field={field}
                    control={control}
                    disabled={disabled}
                  />
                )
              }

              const common = {
                control,
                name: `fields.${field.id}` as const,
                label: field.label,
                required: field.required,
                disabled,
                placeholder: field.placeholder ?? undefined,
                variant: 'outlined' as const,
                inputProps: {
                  maxLength: field.maxLength ?? undefined,
                  // MUI passes no rows with minRows, so a textarea starts at 2 lines in the server HTML.
                  rows: field.type === 'textarea' ? 4 : undefined,
                },
              }

              switch (field.type) {
                case 'email':
                  return <EmailElement key={field.id} {...common} />

                case 'tel':
                  // TelephoneElement refuses international numbers with spaces, such as +31 6 12345678.
                  // This pattern takes 8 to 15 digits with the usual separators.
                  return (
                    <TextFieldElement
                      key={field.id}
                      {...common}
                      type='tel'
                      rules={{
                        pattern: {
                          value: /^(?=(?:\D*\d){8,15}\D*$)\+?[\d\s\-()./]+$/,
                          message: t`Please enter a valid phone number`,
                        },
                      }}
                    />
                  )

                case 'number':
                  return <NumberFieldElement key={field.id} {...common} />

                case 'select':
                  // The empty option shows the placeholder and clears an optional choice. Without a
                  // placeholder, the label sits in the empty select.
                  return (
                    <SelectElement
                      key={field.id}
                      {...common}
                      options={[
                        ...(field.placeholder || !field.required
                          ? [{ id: '', label: field.placeholder ?? '\u00a0' }]
                          : []),
                        ...(field.options ?? []).map((option, index) => ({
                          id: option,
                          label: field.optionLabels?.[index] ?? option,
                        })),
                      ]}
                      SelectProps={{ displayEmpty: Boolean(field.placeholder) }}
                      InputLabelProps={{ shrink: Boolean(field.placeholder) }}
                    />
                  )

                case 'textarea':
                  return <TextFieldElement key={field.id} {...common} multiline minRows={4} />

                default:
                  return (
                    <TextFieldElement
                      key={field.id}
                      {...common}
                      autoComplete={field.autocomplete ?? undefined}
                    />
                  )
              }
            })}
          </FormRow>
        )
      })}

      {outdated && fetched.called && !fetched.loading && (
        <Typography color='error' variant='body2'>
          <Trans>This form has changed. Reload the page and try again.</Trans>
        </Typography>
      )}

      <FormRow>
        <Button
          loading={formState.isSubmitting}
          variant='pill'
          color='primary'
          type='submit'
          size='large'
          disabled={submitted}
          sx={{ justifySelf: 'start' }}
        >
          {submitLabel || <Trans>Submit</Trans>}
        </Button>
      </FormRow>

      <MessageSnackbar
        open={submitted && !redirectUrl}
        variant='pill'
        severity='success'
        action={
          <Button size='medium' variant='pill' color='secondary' fullWidth>
            <Trans>Ok</Trans>
          </Button>
        }
      >
        <>
          {successMessage || (
            <Trans>Your message has been received, we will contact you as soon as we can</Trans>
          )}
        </>
      </MessageSnackbar>

      <ApolloErrorSnackbar error={error} />
    </Form>
  )
}
