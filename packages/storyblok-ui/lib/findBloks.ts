import type { SbBlokData } from '@storyblok/react'

/** The bloks of one component in a blok tree, at each depth. */
export function findBloks<T extends SbBlokData>(bloks: SbBlokData[], component: string): T[] {
  return bloks.flatMap((blok) => [
    ...(blok.component === component ? [blok as T] : []),
    ...Object.values(blok).flatMap((value) =>
      Array.isArray(value) && (value[0] as SbBlokData | undefined)?._uid
        ? findBloks<T>(value as SbBlokData[], component)
        : [],
    ),
  ])
}
