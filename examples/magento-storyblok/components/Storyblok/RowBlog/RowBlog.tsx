import { responsiveVal, VariantImageLabelSwiper } from '@graphcommerce/next-ui'
import { storyblokEditable, type RowBlogBlok } from '@graphcommerce/storyblok-ui'
import { Box } from '@mui/material'
import { BlogItem } from '../../Blog'
import type { StoryblokRowBlog } from '../types'

export type RowBlogProps = {
  /** `resolveStoryblokBloks` of `@graphcommerce/storyblok-ui` writes the `items`. */
  blok: StoryblokRowBlog & Pick<RowBlogBlok, 'items'>
}

export function RowBlog({ blok }: RowBlogProps) {
  if (!blok.items?.length) return null

  return (
    <div {...storyblokEditable(blok)}>
      <VariantImageLabelSwiper title={blok.title ?? ''}>
        {blok.items.map((story) => (
          <Box key={story.uuid} sx={{ width: responsiveVal(260, 400) }}>
            <BlogItem story={story} />
          </Box>
        ))}
      </VariantImageLabelSwiper>
    </div>
  )
}
