import type { MeshContext, Resolvers, SendplaneForm } from '@graphcommerce/graphql-mesh'
import { storefrontFromContext } from '@graphcommerce/magento-store'
import { sendplaneApiKey } from '@graphcommerce/next-config/config'
import { GraphQLError } from 'graphql'

type ApiError = { error?: { code?: string; message?: string; fields?: Record<string, string> } }

type Context = MeshContext & { headers?: Record<string, string> }

async function sendplaneFetch(path: string, context: Context, init: RequestInit = {}) {
  if (!sendplaneApiKey)
    throw new GraphQLError('Set sendplaneApiKey in the GraphCommerce config.', {
      extensions: { code: 'SENDPLANE_NOT_CONFIGURED' },
    })

  // Sendplane limits the requests per visitor. The reverse proxy sets one of these headers to the
  // visitor address.
  const ip =
    context.headers?.['x-real-ip'] ?? context.headers?.['x-forwarded-for']?.split(',')[0].trim()

  // Sendplane returns the labels and the messages in the language of the storefront.
  const locale = storefrontFromContext(context)?.locale

  // sendplane.app redirects to www, and fetch drops the Authorization header on that redirect.
  return fetch(`https://www.sendplane.app${path}${locale ? `?locale=${locale}` : ''}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${sendplaneApiKey}`,
      'Content-Type': 'application/json',
      ...(ip ? { 'X-Client-IP': ip } : {}),
      ...init.headers,
    },
  })
}

function toGraphQLError(status: number, body: ApiError, context: Context) {
  const code = body.error?.code ?? `http_${status}`
  context.logger.error(`[sendplane]: Sendplane answered ${status} ${code}`)

  return new GraphQLError(body.error?.message ?? `Sendplane request failed (${status})`, {
    extensions: { code: `SENDPLANE_${code.toUpperCase()}` },
  })
}

export const resolvers: Resolvers = {
  Query: {
    sendplaneForm: async (_root, args, context) => {
      const response = await sendplaneFetch(`/api/v1/forms/${encodeURIComponent(args.id)}`, context)
      if (response.status === 404) return null

      const body = (await response.json().catch(() => ({}))) as ApiError & SendplaneForm
      if (!response.ok) throw toGraphQLError(response.status, body, context)

      return body
    },
  },
  Mutation: {
    sendplaneSubmit: async (_root, args, context) => {
      const values = Object.fromEntries(args.values.map((v) => [v.id, v.files ?? v.value ?? null]))
      const response = await sendplaneFetch(
        `/api/v1/forms/${encodeURIComponent(args.id)}/entries`,
        context,
        { method: 'POST', body: JSON.stringify({ values, loadedAt: Math.round(args.loadedAt) }) },
      )

      const body = (await response.json().catch(() => ({}))) as ApiError

      if (response.status === 201) return { success: true, fieldErrors: [] }

      if (body.error?.code === 'validation_failed' && body.error.fields) {
        return {
          success: false,
          fieldErrors: Object.entries(body.error.fields).map(([id, message]) => ({ id, message })),
        }
      }

      throw toGraphQLError(response.status, body, context)
    },

    sendplaneUpload: async (_root, args, context) => {
      const response = await sendplaneFetch(
        `/api/v1/forms/${encodeURIComponent(args.id)}/uploads`,
        context,
        {
          method: 'POST',
          body: JSON.stringify({
            fieldId: args.fieldId,
            fileName: args.fileName,
            contentType: args.contentType,
            size: args.size,
          }),
        },
      )

      const body = (await response.json().catch(() => ({}))) as ApiError & {
        path?: string
        uploadUrl?: string
      }

      if (response.status === 201)
        return { path: body.path ?? null, uploadUrl: body.uploadUrl ?? null, error: null }

      if (body.error?.code === 'validation_failed') {
        return {
          path: null,
          uploadUrl: null,
          error: body.error.fields?.[args.fieldId] ?? body.error.message ?? null,
        }
      }

      throw toGraphQLError(response.status, body, context)
    },
  },
}
