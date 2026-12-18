import Head from 'next/head'

const escapes = { '<': '\\u003c', '>': '\\u003e', '&': '\\u0026' }

export function JsonLd<T extends { '@type': string }>(props: {
  keyVal?: string
  item: T & { '@context': 'https://schema.org' }
}) {
  const { item, keyVal } = props

  const json = JSON.stringify(item, (_, value) => (value === null ? undefined : value)).replace(
    /[<>&]/g,
    (char) => escapes[char as keyof typeof escapes],
  )

  return (
    <Head>
      <script
        key={keyVal ?? 'jsonld'}
        type='application/ld+json'
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: json }}
      />
    </Head>
  )
}
