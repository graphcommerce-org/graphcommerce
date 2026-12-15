import type { fetch as fetchType } from '@graphcommerce/graphql-mesh/customFetch'
import type { FunctionPlugin, PluginConfig } from '@graphcommerce/next-config'

export const config: PluginConfig = {
  type: 'function',
  module: '@graphcommerce/graphql-mesh/customFetch',
}

type Search = {
  args: [Parameters<typeof fetchType>[0], Parameters<typeof fetchType>[1]]
  request: Record<string, unknown>
  resolve: (response: Response | Promise<Response>) => void
}

/** The searches of one GraphQL operation that wait for the same request, for each Algolia endpoint. */
const queues = new WeakMap<object, Map<string, Search[]>>()

/**
 * Algolia counts each HTTP request as one search request. The single-index searches that one
 * GraphQL operation starts in the same turn of the event loop go to Algolia as one multi-index
 * search.
 */
export const fetch: FunctionPlugin<typeof fetchType> = (prev, url, options, context) => {
  const [, endpoint, indexName] =
    /^(https:\/\/[^/]+\.algolia\.net\/1\/indexes\/)([^/*]+)\/query$/.exec(
      typeof url === 'string' ? url : '',
    ) ?? []
  const body = options?.body
  if (!context || !indexName || typeof body !== 'string') return prev(url, options, context)

  return new Promise((resolve) => {
    const search: Search = {
      args: [url, options],
      request: { indexName: decodeURIComponent(indexName), ...JSON.parse(body) },
      resolve,
    }

    const operation = queues.get(context) ?? new Map<string, Search[]>()
    queues.set(context, operation)

    const queued = operation.get(endpoint)
    if (queued) {
      queued.push(search)
      return
    }

    const queue = [search]
    operation.set(endpoint, queue)

    setImmediate(async () => {
      operation.delete(endpoint)

      // Algolia accepts 50 searches in one multi-index search.
      const results =
        queue.length > 1 && queue.length <= 50
          ? await prev(
              `${endpoint}*/queries`,
              { ...options, body: JSON.stringify({ requests: queue.map((s) => s.request) }) },
              context,
            )
              .then((response) => (response.ok ? response.json() : undefined))
              .then((json: { results?: unknown[] } | undefined) => json?.results)
              .catch(() => undefined)
          : undefined

      queue.forEach((queuedSearch, index) =>
        queuedSearch.resolve(
          results?.[index] ? Response.json(results[index]) : prev(...queuedSearch.args, context),
        ),
      )
    })
  })
}
