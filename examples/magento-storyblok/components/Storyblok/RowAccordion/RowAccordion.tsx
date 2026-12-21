import { iconChevronDown, IconSvg, Row } from '@graphcommerce/next-ui'
import { RichText, storyblokEditable } from '@graphcommerce/storyblok-ui'
import { Accordion, AccordionDetails, AccordionSummary, Typography } from '@mui/material'
import { useGlobalConfig } from '../GlobalConfigProvider'
import type { StoryblokRowAccordion as RowAccordionBlok } from '../types'

export function RowAccordion({ blok }: { blok: RowAccordionBlok }) {
  const faqGroups = useGlobalConfig()?.faq_groups
  const group =
    (blok.source as unknown as string) === 'global'
      ? faqGroups?.find((faqGroup) => faqGroup.key === blok.source_key)
      : undefined

  if ((blok.source as unknown as string) === 'global' && !group) {
    if (process.env.NODE_ENV !== 'production')
      return <div>RowAccordion FAQ group &ldquo;{blok.source_key}&rdquo; not found</div>
    return null
  }

  const items = group ? group.items : blok.items
  const topic = blok.topic || group?.title

  if (!items?.length) return null

  return (
    <Row {...storyblokEditable(blok)} maxWidth='md'>
      {topic && (
        <Typography
          variant='h5'
          component='h2'
          sx={(theme) => ({ textTransform: 'uppercase', marginBottom: theme.spacings.sm })}
        >
          {topic}
        </Typography>
      )}
      {items.map((item) => (
        <Accordion
          key={item._uid}
          {...storyblokEditable(item)}
          disableGutters
          elevation={0}
          square
          sx={(theme) => ({
            background: 'none',
            borderTop: `1px solid ${theme.vars.palette.divider}`,
            '&:last-of-type': { borderBottom: `1px solid ${theme.vars.palette.divider}` },
            '&::before': { display: 'none' },
          })}
        >
          <AccordionSummary
            expandIcon={<IconSvg src={iconChevronDown} />}
            sx={{ paddingInline: 0, typography: 'h6' }}
          >
            {item.question}
          </AccordionSummary>
          <AccordionDetails sx={{ paddingInline: 0 }}>
            {item.answer && <RichText content={item.answer} />}
          </AccordionDetails>
        </Accordion>
      ))}
    </Row>
  )
}
