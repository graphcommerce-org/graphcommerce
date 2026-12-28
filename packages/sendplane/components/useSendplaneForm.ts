import { useFormGqlMutation } from '@graphcommerce/react-hook-form'
import { useState } from 'react'
import type {
  SendplaneSubmitMutation,
  SendplaneSubmitMutationVariables,
} from './SendplaneSubmit.gql'
import { SendplaneSubmitDocument } from './SendplaneSubmit.gql'

/**
 * The input of the visitor per Sendplane field id, next to the mutation variables. A file field
 * holds the paths of its uploads.
 */
export type SendplaneFormValues = SendplaneSubmitMutationVariables & {
  fields: Record<string, string | number | boolean | string[] | undefined>
}

/**
 * Submits a Sendplane form. Register each field as `fields.<id>`, with the field id from the
 * Sendplane dashboard. A validation error of Sendplane is set on the same name.
 */
export function useSendplaneForm(formId: string) {
  // Sendplane rejects a submit within 2 seconds of this moment.
  const [loadedAt] = useState(() => Date.now())

  const form = useFormGqlMutation<SendplaneSubmitMutation, SendplaneFormValues>(
    SendplaneSubmitDocument,
    {
      defaultValues: { id: formId, loadedAt, values: [], fields: {} },
      onBeforeSubmit: (variables) => ({
        ...variables,
        values: Object.entries(variables.fields).map(([id, value]) => {
          if (Array.isArray(value)) return { id, files: value }
          return { id, value: value === undefined || value === '' ? null : String(value) }
        }),
      }),
      onComplete: (result) => {
        result.data?.sendplaneSubmit.fieldErrors.forEach(({ id, message }) => {
          form.setError(`fields.${id}`, { type: 'server', message })
        })
      },
    },
    { errorPolicy: 'all' },
  )

  const { formState, error, handleSubmit } = form
  const submitted = formState.isSubmitSuccessful && !error

  return {
    form,
    submit: handleSubmit(() => {}),
    submitted,
    /** The fields lock while the form sends and after a successful submit. */
    disabled: formState.isSubmitting || submitted,
  }
}
