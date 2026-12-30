import { useApolloClient } from '@graphcommerce/graphql'
import {
  useStoryblokState as useStoryblokStateBase,
  type ISbStoryData,
  type SbBlokData,
} from '@storyblok/react'
import { useEffect, useRef, useState } from 'react'
import {
  fetchStory,
  resolveStoryblokBloks,
  type FetchStoryOpts,
  type StoryblokStory,
} from './fetch'

export type UseStoryblokStateOptions = {
  /**
   * Skip the bridge subscription and client-side product resolution. Pass `true` outside the
   * Storyblok Visual Editor — `initialStory` is already fully resolved by `fetchStory` in
   * `getStaticProps`.
   */
  skip?: boolean
  /**
   * Storyblok language code the Visual Editor is currently showing. When different from
   * `initialStory`'s language, the hook refetches the story in this language on mount so the editor
   * preview matches the editor's sidebar selection regardless of which GraphCommerce storefront the
   * page renders in. Empty string means "Storyblok-default language".
   */
  editorLanguage?: string
  /** The `properties` that the page gives to `fetchStory`. */
  properties?: FetchStoryOpts['properties']
}

/**
 * Wraps `useStoryblokState` and resolves the data of the bloks client-side with
 * `resolveStoryblokBloks`. This enables live previews in the Storyblok visual editor when a field
 * such as `magento_product_skus` changes.
 *
 * The generic `T` lets the caller narrow the returned `content` to an auto-generated Storyblok
 * content type.
 */
export function useStoryblokState<T = SbBlokData>(
  initialStory: ISbStoryData | null,
  options: UseStoryblokStateOptions = {},
): ISbStoryData<T> | null {
  const { skip = false, editorLanguage, properties } = options
  const story = useStoryblokStateBase(initialStory, { resolveLinks: 'story' })
  const client = useApolloClient()
  const [resolvedStory, setResolvedStory] = useState(story)
  const prevStoryRef = useRef(story)

  // A page builds its properties on each render, so the effects read them from a ref.
  const propertiesRef = useRef(properties)
  useEffect(() => {
    propertiesRef.current = properties
  })

  // Editor language refetch: Storyblok's bridge doesn't proactively push
  // content on language switches (only on field edits), and preview cookies
  // can't reach getStaticProps from third-party iframes. So when the editor's
  // language differs from the initial SSR fetch we refetch client-side once.
  useEffect(() => {
    if (skip || editorLanguage === undefined || !initialStory?.full_slug) return
    const target = editorLanguage || 'default'
    const current = initialStory.lang ?? 'default'
    if (target === current) return

    // Storyblok's `full_slug` is prefixed with the language folder (e.g.
    // `nl/home`). Strip it so the refetch targets the canonical story
    // regardless of which language we're switching to.
    const lang = initialStory.lang
    const baseSlug =
      lang && lang !== 'default' && initialStory.full_slug.startsWith(`${lang}/`)
        ? initialStory.full_slug.slice(lang.length + 1)
        : initialStory.full_slug

    let cancelled = false
    fetchStory(
      baseSlug,
      { preview: true, language: editorLanguage, properties: propertiesRef.current },
      client,
    ).then((result) => {
      if (cancelled) return
      const fetched = result.data?.story
      if (!fetched) return
      prevStoryRef.current = fetched
      setResolvedStory(fetched as typeof story)
    })
    return () => {
      cancelled = true
    }
  }, [skip, editorLanguage, initialStory, client])

  useEffect(() => {
    if (skip) return
    if (prevStoryRef.current === story) return
    prevStoryRef.current = story

    const content = story?.content as StoryblokStory['content'] | undefined
    if (!content?.body && !content?.rows) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setResolvedStory(story)
      return
    }

    const cloned = JSON.parse(JSON.stringify(story)) as StoryblokStory
    resolveStoryblokBloks(
      cloned.content.body ?? cloned.content.rows ?? [],
      { preview: true, language: editorLanguage, properties: propertiesRef.current },
      client,
    ).then(() => setResolvedStory(cloned as typeof story))
  }, [skip, story, client, editorLanguage])

  const finalStory = skip ? initialStory : resolvedStory
  return (finalStory as ISbStoryData<T> | null) ?? null
}
