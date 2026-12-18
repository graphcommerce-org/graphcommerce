import { fetch } from '../plugins/customFetchAlgoliaMultiIndex'

const endpoint = 'https://APP.algolia.net/1/indexes/'
const headers = { 'X-Algolia-API-Key': 'key' }

const search = (index: string, query: string) =>
  [
    `${endpoint}${index}/query`,
    { method: 'POST', headers, body: JSON.stringify({ query }) },
  ] as const

const algolia = () =>
  vi.fn(async (url: RequestInfo | URL, options?: RequestInit) => {
    if (url !== `${endpoint}*/queries`) return Response.json({ url, hits: [options?.body] })

    const { requests } = JSON.parse(options?.body as string) as { requests: { query: string }[] }
    return Response.json({ results: requests.map((request) => ({ hits: [request.query] })) })
  })

describe('customFetchAlgoliaMultiIndex', () => {
  it('sends the searches of one operation as one multi-index search', async () => {
    const prev = algolia()
    const operation = {}

    const responses = await Promise.all([
      fetch(prev, ...search('products', 'shirt'), operation),
      fetch(prev, ...search('categories', 'shirt'), operation),
      fetch(prev, ...search('products_query_suggestions', 'shi'), operation),
    ])

    expect(prev).toHaveBeenCalledTimes(1)
    expect(prev.mock.calls[0][0]).toBe(`${endpoint}*/queries`)
    expect(prev.mock.calls[0][1]?.headers).toEqual(headers)
    expect(JSON.parse(prev.mock.calls[0][1]?.body as string)).toEqual({
      requests: [
        { indexName: 'products', query: 'shirt' },
        { indexName: 'categories', query: 'shirt' },
        { indexName: 'products_query_suggestions', query: 'shi' },
      ],
    })
    expect(await Promise.all(responses.map((response) => response.json()))).toEqual([
      { hits: ['shirt'] },
      { hits: ['shirt'] },
      { hits: ['shi'] },
    ])
  })

  it('sends one search as a single-index search', async () => {
    const prev = algolia()
    const operation = {}

    await fetch(prev, ...search('products', 'shirt'), operation)

    expect(prev).toHaveBeenCalledTimes(1)
    expect(prev.mock.calls[0][0]).toBe(`${endpoint}products/query`)
  })

  it('keeps the searches of different operations in their own requests', async () => {
    const prev = algolia()

    await Promise.all([
      fetch(prev, ...search('products', 'shirt'), {}),
      fetch(prev, ...search('products', 'bag'), {}),
    ])

    expect(prev.mock.calls.map(([url]) => url)).toEqual([
      `${endpoint}products/query`,
      `${endpoint}products/query`,
    ])
  })

  it('keeps the searches of different Algolia applications in their own requests', async () => {
    const prev = algolia()
    const operation = {}

    await Promise.all([
      fetch(prev, ...search('products', 'shirt'), operation),
      fetch(
        prev,
        'https://OTHER.algolia.net/1/indexes/products/query',
        search('products', 'shirt')[1],
        operation,
      ),
    ])

    expect(prev.mock.calls.map(([url]) => url)).toEqual([
      `${endpoint}products/query`,
      'https://OTHER.algolia.net/1/indexes/products/query',
    ])
  })

  it('sends each search on its own when the multi-index search fails', async () => {
    const prev = vi.fn(async (url: RequestInfo | URL) =>
      url === `${endpoint}*/queries`
        ? new Response('{"message":"error"}', { status: 500 })
        : Response.json({ url }),
    )
    const operation = {}

    const responses = await Promise.all([
      fetch(prev, ...search('products', 'shirt'), operation),
      fetch(prev, ...search('categories', 'shirt'), operation),
    ])

    expect(prev).toHaveBeenCalledTimes(3)
    expect(await Promise.all(responses.map((response) => response.json()))).toEqual([
      { url: `${endpoint}products/query` },
      { url: `${endpoint}categories/query` },
    ])
  })

  it('does not change a request without an operation, or to a different URL', async () => {
    const prev = algolia()
    const operation = {}
    const magento = ['https://magento.test/graphql', { method: 'POST', body: '{}' }] as const

    await Promise.all([
      fetch(prev, ...search('products', 'shirt'), undefined),
      fetch(prev, ...search('products', 'bag'), undefined),
      fetch(prev, ...magento, operation),
      fetch(prev, `${endpoint}products/settings`, { method: 'GET' }, operation),
    ])

    expect(prev.mock.calls.map(([url]) => url)).toEqual([
      `${endpoint}products/query`,
      `${endpoint}products/query`,
      'https://magento.test/graphql',
      `${endpoint}products/settings`,
    ])
  })
})
