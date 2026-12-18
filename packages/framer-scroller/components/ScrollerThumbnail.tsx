import { useMotionValueValue } from '@graphcommerce/framer-utils'
import type { ImageProps } from '@graphcommerce/image'
import { Image } from '@graphcommerce/image'
// eslint-disable-next-line import/no-extraneous-dependencies
import { extendableComponent, responsiveVal } from '@graphcommerce/next-ui/Styles'
import { styled, useTheme } from '@mui/material'
import { m, motionValue, useTransform } from 'motion/react'
import { useEffect, useRef } from 'react'
import { useScrollerContext } from '../hooks/useScrollerContext'

const name = 'ScrollerThumbnail'
const parts = ['thumbnail'] as const
type OwnerProps = { active: boolean }

const { withState } = extendableComponent<OwnerProps, typeof name, typeof parts>(name, parts)

export type ScrollerThumbnailProps = {
  idx: number
  image: Pick<ImageProps, 'src' | 'height' | 'width'>
  layoutDependency: boolean
}

const MotionBox = styled(m.div)({})

export function ScrollerThumbnail(props: ScrollerThumbnailProps) {
  const { idx, image, layoutDependency } = props
  const { scrollerRef, scroll, getScrollSnapPositions, items } = useScrollerContext()
  const found = useMotionValueValue(items, (v) => v.find((_, index) => index === idx))
  // This ensures that the first item in the scroller is selected by default.
  // The opacity property is set to 0 by default.
  const item = found ?? {
    visibility: idx === 0 ? motionValue(1) : motionValue(0),
    opacity: motionValue(0),
  }
  const active = useMotionValueValue(item.visibility, (v) => v >= 0.5)
  const theme = useTheme()

  const ref = useRef<HTMLDivElement>(null)

  // Motion mixes the alpha only when both keyframes have the same CSS variables and numbers.
  const boxShadow = useTransform(
    item.visibility,
    [1, 0],
    [
      `inset 0 0 0 2px ${theme.alpha(theme.vars.palette.primary.main, 1)}, 0 0 0 4px ${theme.alpha(
        theme.vars.palette.primary.main,
        `1 * ${theme.vars.palette.action.hoverOpacity}`,
      )}`,
      `inset 0 0 0 2px ${theme.alpha(theme.vars.palette.primary.main, 0)}, 0 0 0 4px ${theme.alpha(
        theme.vars.palette.primary.main,
        `0 * ${theme.vars.palette.action.hoverOpacity}`,
      )}`,
    ],
  )

  const classes = withState({ active })

  const scrollIntoView = () =>
    ref.current?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'auto' })

  const initialRender = useRef(true)

  useEffect(() => {
    if (active && ref.current) {
      // Skip scrollIntoView on initial render
      if (initialRender.current) {
        initialRender.current = false
        return
      }
      // This is a hack to ensure that the scroll animation is finished.
      setTimeout(() => scrollIntoView(), 1)
    }
  }, [active])

  if (!image) return null

  return (
    <MotionBox
      ref={ref}
      className={classes.thumbnail}
      onClick={() => {
        if (!scrollerRef.current) return
        scroll.animating.set(true)
        const { x } = getScrollSnapPositions()
        scrollerRef.current.scrollLeft = x[idx]
        scroll.x.set(x[idx])
        scroll.animating.set(false)
      }}
      layout='position'
      style={{ boxShadow }}
      layoutDependency={layoutDependency}
      sx={(theme) => ({
        padding: '2px',
        mx: `calc(${theme.spacing(1)} / 2)`,
        borderRadius: theme.shape.borderRadius,
      })}
    >
      <Image
        {...image}
        loading='eager'
        sx={{
          height: responsiveVal(35, 90),
          width: 'auto',
          display: 'block',
          pointerEvents: 'none',
          objectFit: 'cover',
          borderRadius: theme.shape.borderRadius - 0.7,
        }}
        sizes={responsiveVal(35, 90)}
      />
    </MotionBox>
  )
}
