import { CombinedGraphQLErrors, useMutation } from '@graphcommerce/graphql'
import { breakpointVal, IconSvg, iconUpload } from '@graphcommerce/next-ui'
import type { Control } from '@graphcommerce/react-hook-form'
import { useController } from '@graphcommerce/react-hook-form'
import { t } from '@lingui/core/macro'
import { Trans } from '@lingui/react/macro'
import {
  Box,
  Button,
  CircularProgress,
  FormControl,
  FormHelperText,
  FormLabel,
  Typography,
} from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import type { SendplaneFormFieldsFragment } from './SendplaneFormFields.gql'
import { SendplaneUploadDocument } from './SendplaneUpload.gql'
import type { SendplaneFormValues } from './useSendplaneForm'

export type SendplaneFileElementProps = {
  formId: string
  field: Pick<
    SendplaneFormFieldsFragment['fields'][number],
    'id' | 'label' | 'required' | 'accept' | 'maxSizeMb' | 'maxFiles'
  >
  control: Control<SendplaneFormValues>
  disabled?: boolean
}

/**
 * File field of a Sendplane form. Each file uploads as soon as the visitor picks it: the browser
 * sends it straight to the storage of Sendplane, and the field value is the list of returned paths.
 * A refused file stays out of the list; its message shows below the field.
 */
export function SendplaneFileElement(props: SendplaneFileElementProps) {
  const { formId, field, control, disabled } = props
  const [upload] = useMutation(SendplaneUploadDocument)
  /** The picked files. `path` is set when the upload is done. */
  const [items, setItems] = useState<{ key: number; name: string; path?: string }[]>([])
  const [refusals, setRefusals] = useState<string[]>([])
  const nextKey = useRef(0)

  const maxFiles = field.maxFiles ?? 1
  const { maxSizeMb } = field
  const uploading = items.some((item) => !item.path)
  let sizeHint: string | undefined
  if (maxSizeMb)
    sizeHint =
      maxFiles > 1
        ? t`Up to ${maxFiles} files, at most ${maxSizeMb} MB each`
        : t`At most ${maxSizeMb} MB`

  const { field: input, fieldState } = useController({
    control,
    name: `fields.${field.id}`,
    rules: {
      validate: (value) => {
        if (uploading) return t`Wait until the files are uploaded`
        if (field.required && !(Array.isArray(value) && value.length))
          return t`This field is required`
        return true
      },
    },
  })

  const { onChange } = input
  useEffect(() => {
    onChange(items.flatMap((item) => (item.path ? [item.path] : [])))
  }, [items, onChange])

  const remove = (key: number) => setItems((current) => current.filter((item) => item.key !== key))

  async function send(file: File, key: number) {
    let error = t`Uploading failed, try again`
    try {
      const { data } = await upload({
        variables: {
          id: formId,
          fieldId: field.id,
          fileName: file.name,
          contentType: file.type,
          size: file.size,
        },
      })

      const result = data?.sendplaneUpload
      if (result?.path && result.uploadUrl) {
        const { path, uploadUrl } = result
        const response = await fetch(uploadUrl, {
          method: 'PUT',
          headers: { 'Content-Type': file.type },
          body: file,
        })
        if (response.ok) {
          setItems((current) =>
            current.map((item) => (item.key === key ? { ...item, path } : item)),
          )
          return
        }
      }
      error = result?.error ?? error
    } catch (e) {
      if (CombinedGraphQLErrors.is(e)) error = e.message
    }
    remove(key)
    setRefusals((current) => [...current, `${file.name}: ${error}`])
  }

  function pick(files: File[]) {
    // With one file, an accepted new file replaces the old one.
    let room = maxFiles === 1 ? 1 : maxFiles - items.length
    const added: { file: File; key: number }[] = []
    const refused: string[] = []

    // Sendplane checks the same rules on upload.
    files.forEach((file) => {
      let error: string | undefined
      if (field.accept && !field.accept.includes(file.type))
        error = t`This file type is not allowed`
      else if (maxSizeMb && file.size > maxSizeMb * 1024 * 1024) error = t`At most ${maxSizeMb} MB`
      else if (room <= 0) error = t`You can add at most ${maxFiles} files`

      if (error) {
        refused.push(`${file.name}: ${error}`)
        return
      }
      room -= 1
      added.push({ file, key: nextKey.current++ })
    })

    setRefusals(refused)
    if (!added.length) return
    setItems([
      ...(maxFiles === 1 ? [] : items),
      ...added.map(({ file, key }) => ({ key, name: file.name })),
    ])
    added.forEach(({ file, key }) => send(file, key))
  }

  return (
    <FormControl
      required={field.required}
      error={Boolean(fieldState.error || refusals.length)}
      disabled={disabled}
      fullWidth
    >
      <FormLabel>{field.label}</FormLabel>

      <Button
        component='label'
        fullWidth
        disabled={disabled || uploading || (maxFiles > 1 && items.length >= maxFiles)}
        sx={(theme) => ({
          mt: 0.5,
          py: 4,
          flexDirection: 'column',
          gap: 1,
          color: 'text.primary',
          fontWeight: 'normal',
          border: `2px dashed ${theme.vars.palette.divider}`,
          ...breakpointVal(
            'borderRadius',
            theme.shape.borderRadius * 1.5,
            theme.shape.borderRadius * 2,
            theme.breakpoints.values,
          ),
        })}
      >
        <IconSvg src={iconUpload} size='medium' />
        {maxFiles > 1 ? <Trans>Choose files</Trans> : <Trans>Choose file</Trans>}
        <input
          hidden
          type='file'
          multiple={maxFiles > 1}
          name={input.name}
          accept={field.accept?.join(',')}
          onChange={(event) => {
            pick([...(event.target.files ?? [])])
            event.target.value = ''
          }}
        />
      </Button>

      {items.map((item) => (
        <Box key={item.key} sx={{ mt: 1, display: 'flex', alignItems: 'center', gap: 2 }}>
          <Typography variant='body2' noWrap sx={{ minWidth: 0 }}>
            {item.name}
          </Typography>
          {!item.path && <CircularProgress size={16} />}
          {item.path && !disabled && (
            <Button size='small' onClick={() => remove(item.key)}>
              <Trans>Remove</Trans>
            </Button>
          )}
        </Box>
      ))}

      <FormHelperText>
        {fieldState.error?.message ?? (refusals.join(', ') || sizeHint)}
      </FormHelperText>
    </FormControl>
  )
}
