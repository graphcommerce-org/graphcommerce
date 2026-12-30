import { Container } from '@graphcommerce/next-ui'
import { RichText, storyblokEditable } from '@graphcommerce/storyblok-ui'
import { useGlobalConfig } from '../Storyblok/GlobalConfigProvider'

export function HeaderNotice() {
  const globalConfig = useGlobalConfig()
  const notice = globalConfig?.header_notice

  // A cleared richtext field holds one paragraph without content.
  if (!notice?.content?.some((node) => 'content' in node && node.content?.length)) return null

  return (
    <Container
      {...storyblokEditable(globalConfig)}
      sizing='shell'
      maxWidth={false}
      sx={(theme) => ({
        paddingBlock: `calc(${theme.spacings.xxs} / 2)`,
        backgroundColor: theme.vars.palette.primary.main,
        color: theme.vars.palette.primary.contrastText,
        textAlign: 'center',
        textWrap: 'balance',
      })}
    >
      <RichText
        content={notice}
        sxRenderer={{
          paragraph: { typography: 'caption', margin: 0 },
          link: { color: 'inherit', textDecoration: 'underline' },
        }}
      />
    </Container>
  )
}
