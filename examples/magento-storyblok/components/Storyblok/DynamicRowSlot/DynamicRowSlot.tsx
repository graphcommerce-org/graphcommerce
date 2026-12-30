import { storyblokEditable } from '@graphcommerce/storyblok-ui'
import { Container, Typography } from '@mui/material'
import type { StoryblokDynamicRowSlot } from '../types'

/** The marker of a slot in the Visual Editor. `RowRenderer` renders the rows of the slot. */
export function DynamicRowSlot({ blok }: { blok: StoryblokDynamicRowSlot }) {
  return (
    <Container {...storyblokEditable(blok)}>
      <Typography
        variant='caption'
        component='div'
        sx={{
          border: '1px dashed',
          borderColor: 'divider',
          borderRadius: 1,
          color: 'text.secondary',
          textAlign: 'center',
          p: 1,
          my: 1,
        }}
      >
        Dynamic row slot: {blok.name}
      </Typography>
    </Container>
  )
}
