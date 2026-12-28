// @vitest-environment happy-dom
import type * as ReactHookForm from '@graphcommerce/react-hook-form'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { ResetPasswordForm } from './ResetPasswordForm'

const query = vi.hoisted(() => ({ current: {} as { email?: string } }))
vi.mock('next/router', () => ({ useRouter: () => ({ query: query.current }) }))

vi.mock('@lingui/core/macro', () => ({ t: (strings: TemplateStringsArray) => strings[0] }))
vi.mock('@lingui/react/macro', () => ({
  Trans: (props: { children: React.ReactNode }) => props.children,
}))

vi.mock('@graphcommerce/next-ui', () => ({
  Button: (props: { children: React.ReactNode }) => <button type='submit'>{props.children}</button>,
  Form: 'form',
  FormActions: 'div',
  FormRow: 'div',
  InputCheckmark: () => null,
}))

// The index of ecommerce-ui loads the interceptors of the example, and through them it imports itself
vi.mock('@graphcommerce/ecommerce-ui', async () => ({
  ...(await import('../../../ecommerce-ui/components/FormComponents/EmailElement')),
  PasswordRepeatElement: () => null,
}))
vi.mock('../ValidatedPasswordElement/ValidatedPasswordElement', () => ({
  ValidatedPasswordElement: () => null,
}))
vi.mock('../ApolloCustomerError/ApolloCustomerErrorAlert', () => ({
  ApolloCustomerErrorAlert: () => null,
}))

vi.mock('@graphcommerce/react-hook-form', async () => {
  const rhf = await vi.importActual<typeof ReactHookForm>('react-hook-form')
  return {
    useController: rhf.useController,
    emailPattern: /@/,
    useFormGqlMutation: (_document: unknown, options: Parameters<typeof rhf.useForm>[0]) =>
      rhf.useForm(options),
  }
})

afterEach(cleanup)

it('accepts an email address when the reset link has none', () => {
  query.current = {}
  render(<ResetPasswordForm token='token' />)

  const email = screen.getByRole<HTMLInputElement>('textbox')
  expect(email.readOnly).toBe(false)

  fireEvent.change(email, { target: { value: 'customer@example.test' } })
  expect(email.value).toBe('customer@example.test')
})

it('shows the email address of the reset link as read-only', () => {
  query.current = { email: 'customer@example.test' }
  render(<ResetPasswordForm token='token' />)

  const email = screen.getByRole<HTMLInputElement>('textbox')
  expect(email.readOnly).toBe(true)
  expect(email.value).toBe('customer@example.test')
})
