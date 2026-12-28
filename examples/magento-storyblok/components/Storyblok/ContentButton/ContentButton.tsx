import { multilinkHref, storyblokEditable } from '@graphcommerce/storyblok-ui'
import { Button } from '@mui/material'
import type { StoryblokContentButton as ContentButtonBlok } from '../types'

export function ContentButton({ blok }: { blok: ContentButtonBlok }) {
  const href = multilinkHref(blok.url)
  const outlined = (blok.button_style as unknown as string) === 'outlined'

  if (!href) return null

  return (
    <Button
      {...storyblokEditable(blok)}
      href={href}
      variant={outlined ? 'outlined' : 'contained'}
      color={outlined ? 'inherit' : 'primary'}
      size='large'
      sx={(theme) => ({ '&:not(:last-child)': { marginRight: theme.spacings.xxs } })}
    >
      {blok.title}
    </Button>
  )
}
