import { GuestNewsletter } from '@graphcommerce/magento-newsletter'
import { Container } from '@graphcommerce/next-ui'
import { multilinkHref, RichText, storyblokEditable } from '@graphcommerce/storyblok-ui'
import { Box, Button, Typography } from '@mui/material'
import type { StoryblokRowCallout as RowCalloutBlok } from '../types'

export function RowCallout({ blok }: { blok: RowCalloutBlok }) {
  const ctaType = (blok.cta_type as unknown as string) || 'page_links'

  return (
    <Container
      {...storyblokEditable(blok)}
      maxWidth={false}
      sx={(theme) => ({
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) minmax(0, 1fr)' },
        columnGap: theme.spacings.xxl,
        rowGap: theme.spacings.md,
        alignItems: 'center',
        paddingBlock: theme.spacings.xl,
        marginBottom: theme.spacings.xxl,
        background: theme.vars.palette.background.paper,
        borderBlock: `1px solid ${theme.vars.palette.divider}`,
      })}
    >
      <Box sx={(theme) => ({ display: 'grid', gap: theme.spacings.xs })}>
        {blok.topic && (
          <Typography variant='overline' component='div' color='text.secondary'>
            {blok.topic}
          </Typography>
        )}
        {blok.title && (
          <Typography variant='h3' component='h2'>
            {blok.title}
          </Typography>
        )}
        {blok.copy && <RichText content={blok.copy} />}
      </Box>

      {ctaType === 'page_links' && !!blok.page_links?.length && (
        <Box
          sx={(theme) => ({
            display: 'flex',
            flexWrap: 'wrap',
            gap: theme.spacings.xs,
            justifyContent: { md: 'end' },
          })}
        >
          {blok.page_links.map((link) => (
            <Button
              key={link._uid}
              {...storyblokEditable(link)}
              href={multilinkHref(link.url)}
              variant='pill'
              color='primary'
              size='large'
            >
              {link.title}
            </Button>
          ))}
        </Box>
      )}
      {ctaType === 'newsletter' && (
        <GuestNewsletter
          sx={(theme) => ({
            padding: 0,
            [theme.breakpoints.up('sm')]: {
              gridTemplateColumns: 'minmax(0, 1fr) auto',
              alignItems: 'start',
            },
          })}
        />
      )}
    </Container>
  )
}
