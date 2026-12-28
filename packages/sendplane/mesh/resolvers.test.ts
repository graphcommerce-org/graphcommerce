import { afterEach, describe, expect, it, vi } from 'vitest'
import { resolvers } from './resolvers'

vi.mock(import('@graphcommerce/next-config/config'), async (importOriginal) => ({
  ...(await importOriginal()),
  sendplaneApiKey: 'sk_test',
  storefront: [{ locale: 'de', magentoStoreCode: 'de_DE' }],
}))

const context = {
  headers: { store: 'de_DE', 'x-forwarded-for': '203.0.113.7, 10.0.0.1' },
  logger: { error: vi.fn() },
}

type Field = (root: object, args: object, context: object, info: object) => Promise<unknown>
const { sendplaneForm } = resolvers.Query as { sendplaneForm: Field }
const { sendplaneSubmit, sendplaneUpload } = resolvers.Mutation as Record<string, Field>

function answer(status: number, body: object) {
  const fetchMock = vi.fn(async () => new Response(JSON.stringify(body), { status }))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

afterEach(() => vi.unstubAllGlobals())

describe('sendplaneForm', () => {
  it('returns null for an unknown form', async () => {
    answer(404, { error: { code: 'form_not_found' } })
    expect(await sendplaneForm({}, { id: 'a' }, context, {})).toBeNull()
  })

  it('throws the error code of Sendplane', async () => {
    answer(429, { error: { code: 'rate_limited', message: 'Too many requests' } })
    await expect(sendplaneForm({}, { id: 'a' }, context, {})).rejects.toMatchObject({
      message: 'Too many requests',
      extensions: { code: 'SENDPLANE_RATE_LIMITED' },
    })
  })
})

describe('sendplaneSubmit', () => {
  const args = {
    id: 'a/b',
    loadedAt: 1000.6,
    values: [
      { id: 'name', value: 'Jane' },
      { id: 'phone', value: null },
      { id: 'photo', files: ['uploads/1.jpg'] },
    ],
  }

  it('sends the values per field id, with the key, the locale and the visitor address', async () => {
    const fetchMock = answer(201, { id: 'entry' })

    expect(await sendplaneSubmit({}, args, context, {})).toEqual({ success: true, fieldErrors: [] })

    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('https://www.sendplane.app/api/v1/forms/a%2Fb/entries?locale=de')
    expect(init.headers).toMatchObject({
      Authorization: 'Bearer sk_test',
      'X-Client-IP': '203.0.113.7',
    })
    expect(JSON.parse(init.body as string)).toEqual({
      values: { name: 'Jane', phone: null, photo: ['uploads/1.jpg'] },
      loadedAt: 1001,
    })
  })

  it('returns the validation errors per field', async () => {
    answer(400, { error: { code: 'validation_failed', fields: { name: 'Required' } } })

    expect(await sendplaneSubmit({}, args, context, {})).toEqual({
      success: false,
      fieldErrors: [{ id: 'name', message: 'Required' }],
    })
  })

  it('throws each other error', async () => {
    answer(400, { error: { code: 'too_fast', message: 'Too fast' } })

    await expect(sendplaneSubmit({}, args, context, {})).rejects.toMatchObject({
      extensions: { code: 'SENDPLANE_TOO_FAST' },
    })
  })
})

describe('sendplaneUpload', () => {
  const args = { id: 'a', fieldId: 'photo', fileName: '1.jpg', contentType: 'image/jpeg', size: 10 }

  it('returns the upload URL', async () => {
    answer(201, { path: 'uploads/1.jpg', uploadUrl: 'https://storage.example/1' })

    expect(await sendplaneUpload({}, args, context, {})).toEqual({
      path: 'uploads/1.jpg',
      uploadUrl: 'https://storage.example/1',
      error: null,
    })
  })

  it('returns the message of a refused file', async () => {
    answer(400, { error: { code: 'validation_failed', fields: { photo: 'Too large' } } })

    expect(await sendplaneUpload({}, args, context, {})).toEqual({
      path: null,
      uploadUrl: null,
      error: 'Too large',
    })
  })
})
