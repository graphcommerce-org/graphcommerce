# @graphcommerce/sendplane

Renders a form from [Sendplane](https://www.sendplane.app) with the form
elements of the shop.

## Installation

1. Add the package:

   ```bash
   yarn add @graphcommerce/sendplane
   ```

2. Set the secret API key from the Sendplane dashboard
   ([`sendplaneApiKey`](./Config.graphqls)):

   ```bash
   GC_SENDPLANE_API_KEY="sk_live_..."
   ```

3. Render [`SendplaneForm`](./components/SendplaneForm.tsx) with the ID of the
   form from the Sendplane dashboard. `SendplaneForm` renders each field of the
   form and submits the entry to Sendplane.

   ```tsx
   import { SendplaneForm } from '@graphcommerce/sendplane'

   export function ContactForm() {
     return (
       <SendplaneForm
         formId='00000000-0000-0000-0000-000000000000'
         submitLabel='Send'
         successMessage='Thank you for your message'
       />
     )
   }
   ```

   `redirectUrl='/thank-you'` opens that page after a submit, in place of the
   success message.

## Fields in the static HTML

Query [`SendplaneFormDocument`](./components/SendplaneForm.graphql) in
`getStaticProps` and pass the form to `SendplaneForm`. The static HTML holds the
fields, and the browser sends no request for them.

```tsx
import { SendplaneForm, SendplaneFormDocument } from '@graphcommerce/sendplane'
import type { SendplaneFormFieldsFragment } from '@graphcommerce/sendplane'
import type { GetStaticProps } from 'next'
import { graphqlSsrClient } from '../lib/graphql/graphqlSsrClient'

const formId = '00000000-0000-0000-0000-000000000000'

type Props = { sendplaneForm: SendplaneFormFieldsFragment | null }

export default function ContactPage({ sendplaneForm }: Props) {
  return <SendplaneForm formId={formId} sendplaneForm={sendplaneForm} />
}

export const getStaticProps: GetStaticProps<Props> = async (context) => {
  const form = await graphqlSsrClient(context).query({
    query: SendplaneFormDocument,
    variables: { id: formId },
  })
  return {
    props: { sendplaneForm: form.data?.sendplaneForm ?? null },
    revalidate: 60 * 20,
  }
}
```

When Sendplane returns an error on a field that the page does not hold,
`SendplaneForm` fetches the current fields.

## Languages

The [resolvers](./mesh/resolvers.ts) send the locale of the storefront to
Sendplane. Sendplane returns the labels, the options and the error messages in
that locale. Add each locale of the shop on the Languages tab of the form in the
Sendplane dashboard.

## Fill a field from the URL

`/contact?subject=Return` fills the field with the ID `subject`. The Sendplane
dashboard shows the ID of each field.

## Name and address

Each field has its own row, with two exceptions. `SendplaneForm` reads the
Autofill value of each field from the Sendplane dashboard, and two fields that
follow each other share a row when their Autofill values are one of these pairs:

| Autofill values              | Row                            |
| ---------------------------- | ------------------------------ |
| `First name` and `Last name` | Two equal columns              |
| `Postal code` and `City`     | Columns of 2 parts and 3 parts |

Sendplane sets `First name` and `Last name` on the name fields of each new form.
Set Autofill to `None` on a field in the Sendplane dashboard to give that field
its own row.

## Form with your own layout

[`useSendplaneForm`](./components/useSendplaneForm.ts) submits the entry. Give
each field the name `fields.<field ID>`. `useSendplaneForm` sets a validation
error of Sendplane on the same name.

```tsx
import {
  ApolloErrorSnackbar,
  TextFieldElement,
} from '@graphcommerce/ecommerce-ui'
import { Button, Form, FormRow } from '@graphcommerce/next-ui'
import { useSendplaneForm } from '@graphcommerce/sendplane'

export function CallMeBackForm() {
  const { form, submit, submitted, disabled } = useSendplaneForm(
    '00000000-0000-0000-0000-000000000000',
  )

  return (
    <Form noValidate onSubmit={submit}>
      <FormRow>
        <TextFieldElement
          control={form.control}
          name='fields.phone'
          label='Phone number'
          required
          disabled={disabled}
        />
      </FormRow>
      <Button
        type='submit'
        loading={form.formState.isSubmitting}
        disabled={submitted}
      >
        Call me back
      </Button>
      <ApolloErrorSnackbar error={form.error} />
    </Form>
  )
}
```

[`SendplaneFileElement`](./components/SendplaneFileElement.tsx) is the file
field. It uploads each file to Sendplane when the visitor selects it.

## Rate limit per visitor

Sendplane limits the number of requests per visitor. The resolvers send the
visitor address from the header `X-Real-IP`, or from the first address in
`X-Forwarded-For`. Make sure that your reverse proxy sets one of these headers.
