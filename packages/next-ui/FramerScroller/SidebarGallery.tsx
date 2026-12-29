import { usePrevPageRouter } from '@graphcommerce/framer-next-pages/hooks/usePrevPageRouter'
import type { MotionImageAspectProps, ScrollerButtonProps } from '@graphcommerce/framer-scroller'
import {
  MotionImageAspect,
  Scroller,
  ScrollerButton,
  ScrollerDots,
  ScrollerProvider,
  ScrollerThumbnails,
  unstable_usePreventScroll as usePreventScroll,
} from '@graphcommerce/framer-scroller'
import { dvh, useMotionValueValue } from '@graphcommerce/framer-utils'
import { sidebarGallery } from '@graphcommerce/next-config/config'
import { sxx } from '@graphcommerce/next-ui'
import { t } from '@lingui/core/macro'
import type { SxProps, Theme } from '@mui/material'
import {
  Box,
  Fab,
  styled,
  Unstable_TrapFocus as TrapFocus,
  useEventCallback,
  useTheme,
} from '@mui/material'
import type { MotionStyle, Point } from 'motion/react'
import { animate, m, useDomEvent, useMotionValue, useMotionValueEvent } from 'motion/react'
import { useRouter } from 'next/router'
import type React from 'react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import {
  iconChevronLeft,
  iconChevronRight,
  iconFullscreen,
  iconFullscreenExit,
  iconZoomIn,
  iconZoomOut,
} from '../icons'
import { IconSvg } from '../IconSvg'
import { Row } from '../Row/Row'
import { extendableComponent } from '../Styles'
import { responsiveVal } from '../Styles/responsiveVal'

const MotionBox = styled(m.div)({})

const imageZoom = Boolean(sidebarGallery?.imageZoom)
const maxScale = 4
const tapScale = 2.5
const buttonScale = 1.5
const zoomTransition = { duration: 0.3, ease: 'easeOut' } as const

type SidebarGalleryVariant = 'default' | 'oneColumn'

type OwnerState = {
  zoomed: boolean
  disableZoom: boolean
  sticky: boolean
  variantMd: SidebarGalleryVariant
}
const name = 'SidebarGallery'
const parts = [
  'row',
  'root',
  'scrollerContainer',
  'scroller',
  'sidebarWrapper',
  'sidebar',
  'bottomCenter',
  'sliderButtons',
  'toggleIcon',
  'zoomButtons',
  'zoomIn',
  'zoomOut',
  'topRight',
  'centerLeft',
  'centerRight',
  'dots',
] as const
const { withState, selectors } = extendableComponent<OwnerState, typeof name, typeof parts>(
  name,
  parts,
)

export type SidebarGalleryProps = {
  sidebar: React.ReactNode
  images: MotionImageAspectProps[]
  aspectRatio?: [number, number]
  routeHash?: string
  sx?: SxProps<Theme>
  /** Turns off the fullscreen gallery, and with it the image zoom of `sidebarGallery.imageZoom`. */
  disableZoom?: boolean
  disableSticky?: boolean
  variantMd?: SidebarGalleryVariant
  beforeScroller?: React.ReactNode
  afterScroller?: React.ReactNode
} & Pick<ScrollerButtonProps, 'showButtons'>

export function SidebarGallery(props: SidebarGalleryProps) {
  const {
    sidebar,
    images,
    aspectRatio: [width, height] = [1, 1],
    sx,
    routeHash = 'gallery',
    showButtons,
    disableZoom = false,
    disableSticky = false,
    variantMd = 'default',
    beforeScroller,
    afterScroller,
  } = props

  const rootRef = useRef<HTMLDivElement>(null)
  const scrollerRef = useRef<HTMLDivElement>(null)
  const sidebarWrapperRef = useRef<HTMLDivElement>(null)
  const router = useRouter()
  const prevRoute = usePrevPageRouter()
  // const classes = useMergedClasses(useStyles({ clientHeight, aspectRatio }).classes, props.classes)

  const route = `#${routeHash}`
  // We're using the URL to manage the state of the gallery. A page that opens with #gallery has no
  // previous page and renders without zoom, the same as the server render.
  const routeZoomed = router.asPath.endsWith(route) && Boolean(prevRoute?.pathname)

  const scale = useMotionValue(1)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const targetScale = useRef(1)
  const atMaxScale = useMotionValueValue(scale, (v) => v >= maxScale)
  const [zoomIndex, setZoomIndex] = useState<number | null>(null)
  // The src of each image that was zoomed in. Such an image keeps its zoom file, so the browser
  // changes the file of an image one time.
  const [zoomFiles, setZoomFiles] = useState<unknown[]>([])
  const canZoomImage = imageZoom && routeZoomed

  // The gallery stays zoomed until the image is at its normal size, so the layout animation starts
  // from an image without a transform.
  const zoomed = routeZoomed || zoomIndex !== null
  usePreventScroll(zoomed)

  // cleanup if someone enters the page with #gallery
  useEffect(() => {
    if (prevRoute?.pathname || !router.asPath.endsWith(route)) return undefined
    let active = true
    const removeHash = async () => {
      try {
        await router.replace(router.asPath.replace(route, ''))
      } catch (e) {
        // The route change of Next.js after hydration can cancel this replace.
        if (!(e as { cancelled?: boolean }).cancelled) throw e
        if (active) await removeHash()
      }
    }
    // eslint-disable-next-line @typescript-eslint/no-floating-promises
    removeHash()
    return () => {
      active = false
    }
  }, [prevRoute?.pathname, route, router, zoomed])

  // The zoomed gallery moves up by its layout distance to the top of the page, so it fills the full
  // screen height. offsetTop ignores transforms, so the Framer layout animation and the translate
  // do not change the measurement. The sidebar keeps its size from before the zoom, so its content
  // does not move while it slides out.
  const measureZoomOffsets = useCallback(() => {
    const root = rootRef.current
    if (!root || !sidebarWrapperRef.current) return
    let top = 0
    for (let el: HTMLElement | null = root; el; el = el.offsetParent as HTMLElement | null) {
      top += el.offsetTop
    }
    root.style.setProperty('--zoom-offset', `${top}px`)
    if (!zoomed) {
      root.style.setProperty('--sidebar-width', `${sidebarWrapperRef.current.offsetWidth}px`)
      root.style.setProperty('--sidebar-height', `${sidebarWrapperRef.current.offsetHeight}px`)
    }
  }, [zoomed])

  useEffect(() => {
    measureZoomOffsets()
    window.addEventListener('resize', measureZoomOffsets)
    return () => window.removeEventListener('resize', measureZoomOffsets)
  }, [measureZoomOffsets])

  // Motion sets a transform on the root during its layout animation.
  const isLayoutAnimating = () => {
    const root = rootRef.current
    return Boolean(root) && getComputedStyle(root as HTMLElement).transform !== 'none'
  }

  const imageIndex = () =>
    Math.round((scrollerRef.current?.scrollLeft ?? 0) / (scrollerRef.current?.clientWidth || 1))

  useMotionValueEvent(scale, 'change', (v) => {
    setZoomIndex((current) => (v > 1 ? (current ?? imageIndex()) : null))
    if (v > 1) return
    x.jump(0)
    y.jump(0)
  })

  /**
   * Scales the image in view by `ratio` and moves it by `move`. The image point under `origin`
   * (client coordinates, default the center) stays in place. The move stops at the image edges.
   */
  const zoomBy = (
    ratio: number,
    origin?: Point,
    move: Point = { x: 0, y: 0 },
    animated = false,
  ) => {
    const scroller = scrollerRef.current
    const picture = scroller?.children[imageIndex()]?.querySelector<HTMLElement>(':scope > picture')
    if (!scroller || !picture || images[imageIndex()]?.Additional) return
    // The image zooms in when the layout animation to fullscreen is complete.
    if (ratio > 1 && isLayoutAnimating()) return

    const rect = scroller.getBoundingClientRect()
    const pictureStyle = getComputedStyle(picture)
    const start = { scale: scale.get(), x: x.get(), y: y.get() }
    const originX = origin ? origin.x - rect.left - rect.width / 2 : 0
    const originY = origin ? origin.y - rect.top - rect.height / 2 : 0

    // The position inside the image edges at a scale.
    const position = (toScale: number) => {
      const factor = toScale / start.scale
      const maxX = Math.max(0, (parseFloat(pictureStyle.width) * toScale - rect.width) / 2)
      const maxY = Math.max(0, (parseFloat(pictureStyle.height) * toScale - rect.height) / 2)
      return {
        x: Math.min(maxX, Math.max(-maxX, originX - (originX - start.x) * factor + move.x)),
        y: Math.min(maxY, Math.max(-maxY, originY - (originY - start.y) * factor + move.y)),
      }
    }

    // An animated zoom starts from the target of the zoom that runs, so each button click counts.
    const from = animated ? targetScale.current : start.scale
    // A pinch back to the normal size can end a fraction above 1.
    const nextScale = from * ratio < 1.000001 ? 1 : Math.min(maxScale, from * ratio)
    targetScale.current = nextScale
    const index = imageIndex()
    const { src } = images[index]
    if (nextScale > 1) {
      // The image has its zoom styles and its zoom file before the first frame of the zoom.
      flushSync(() => {
        setZoomIndex((current) => current ?? index)
        setZoomFiles((files) => (files.includes(src) ? files : [...files, src]))
      })
    }
    const end = position(nextScale)
    if (animated) {
      animate(scale, nextScale, {
        ...zoomTransition,
        // The time of the render above is not a part of the animation.
        startTime: performance.now(),
        onUpdate: (toScale) => {
          // A zoom in moves in a straight line to its end position. A zoom out follows the image
          // edges at each scale, so it shows no background beside an image that fills the screen.
          const progress = (toScale - start.scale) / (nextScale - start.scale)
          const to =
            nextScale > start.scale
              ? {
                  x: start.x + (end.x - start.x) * progress,
                  y: start.y + (end.y - start.y) * progress,
                }
              : position(toScale)
          x.jump(to.x)
          y.jump(to.y)
        },
      })
    } else {
      scale.jump(nextScale)
      x.jump(end.x)
      y.jump(end.y)
    }
  }

  const zoomOut = useEventCallback(() => zoomBy(0, undefined, undefined, true))

  // A second push cancels the first one with an error, and a second back leaves the page.
  const routeChanging = useRef(false)

  useEffect(() => {
    routeChanging.current = false
    if (!routeZoomed) zoomOut()
  }, [routeZoomed, zoomOut])

  const pointers = useRef(new Map<number, Point>())
  // The start of a click or tap, and the previous tap of a double tap.
  const tap = useRef<{ start?: Point; previous?: Point & { time: number } }>({})

  const onPointerDownScroller: React.PointerEventHandler<HTMLDivElement> = (e) => {
    if (!canZoomImage) return
    if (e.isPrimary) pointers.current.clear()
    tap.current.start = e.isPrimary && e.button === 0 ? { x: e.clientX, y: e.clientY } : undefined
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
  }

  const onPointerMoveScroller: React.PointerEventHandler<HTMLDivElement> = (e) => {
    const previous = pointers.current.get(e.pointerId)
    if (!previous || !e.buttons) {
      pointers.current.delete(e.pointerId)
      return
    }
    const current = { x: e.clientX, y: e.clientY }
    pointers.current.set(e.pointerId, current)

    const other = [...pointers.current].find(([id]) => id !== e.pointerId)?.[1]
    if (!other) {
      if (zoomIndex !== null)
        zoomBy(1, undefined, { x: current.x - previous.x, y: current.y - previous.y })
      return
    }

    const center = { x: (previous.x + other.x) / 2, y: (previous.y + other.y) / 2 }
    zoomBy(
      Math.hypot(current.x - other.x, current.y - other.y) /
        Math.hypot(previous.x - other.x, previous.y - other.y),
      center,
      { x: (current.x + other.x) / 2 - center.x, y: (current.y + other.y) / 2 - center.y },
    )
  }

  const onPointerUpScroller: React.PointerEventHandler<HTMLDivElement> = (e) => {
    if (!pointers.current.delete(e.pointerId)) return
    const { start, previous } = tap.current
    tap.current = {}
    if (e.type !== 'pointerup' || !start) return

    const point = { x: e.clientX, y: e.clientY }
    if (Math.hypot(point.x - start.x, point.y - start.y) >= 8) return

    // A mouse click zooms. A touch zooms on the second tap, so one tap leaves the image as it is.
    const isDoubleTap =
      previous &&
      e.timeStamp - previous.time < 300 &&
      Math.hypot(point.x - previous.x, point.y - previous.y) < 30
    if (e.pointerType === 'mouse' || isDoubleTap) {
      zoomBy(scale.get() > 1 ? 0 : tapScale, point, undefined, true)
    } else {
      tap.current.previous = { ...point, time: e.timeStamp }
    }
  }

  useDomEvent(
    scrollerRef,
    'wheel',
    (e) => {
      const { ctrlKey, deltaX, deltaY, clientX, clientY } = e as WheelEvent
      if (!canZoomImage) return
      if (ctrlKey || Math.abs(deltaY) > Math.abs(deltaX)) {
        e.preventDefault()
        zoomBy(Math.exp(-deltaY * (ctrlKey ? 0.01 : 0.002)), { x: clientX, y: clientY })
      } else if (zoomIndex !== null) {
        e.preventDefault()
        zoomBy(1, undefined, { x: -deltaX, y: 0 })
      }
    },
    { passive: false },
  )

  const toggle = () => {
    if (disableZoom || routeChanging.current) return
    routeChanging.current = true
    // The focus is on the image area before the layout animation. The focus trap then moves no
    // focus, so the browser does not scroll to the image area during the animation.
    const container = scrollerRef.current?.parentElement
    if (routeZoomed || !container?.contains(document.activeElement))
      container?.focus({ preventScroll: true })
    if (!routeZoomed) {
      measureZoomOffsets()
      router.push(route, undefined, { shallow: true }).catch((e) => {
        // The route change of Next.js after hydration can cancel this push.
        routeChanging.current = false
        if (!(e as { cancelled?: boolean }).cancelled) throw e
      })
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      router.back()
    }
  }

  const classes = withState({ zoomed, disableZoom, sticky: !disableSticky, variantMd })
  const theme = useTheme()
  const windowRef = useRef(typeof window !== 'undefined' ? window : null)

  const handleEscapeKey = (e: KeyboardEvent | Event) => {
    if (routeZoomed && (e as KeyboardEvent)?.key === 'Escape') toggle()
  }

  const dragStart = useMotionValue<number>(0)
  const onMouseDownScroller: React.MouseEventHandler<HTMLDivElement> = (e) => {
    if (dragStart.get() === e.clientX) return
    dragStart.set(e.clientX)
  }
  const onMouseUpScroller: React.MouseEventHandler<HTMLDivElement> = (e) => {
    // In fullscreen, a click zooms the image or closes the gallery. A double click only opens it.
    if (canZoomImage || (routeZoomed && isLayoutAnimating())) return
    const currentDragLoc = e.clientX
    if (Math.abs(currentDragLoc - dragStart.get()) < 8) toggle()
  }

  useDomEvent(windowRef, 'keyup', handleEscapeKey, { passive: true })

  const headerHeight = `${theme.appShell.headerHeightSm} - ${theme.spacings.sm} * 2`
  const galleryMargin = theme.spacings.lg

  const maxHeight = `calc(100vh - ${headerHeight} - ${galleryMargin})`
  const ratio = `calc(${height} / ${width} * 100%)`

  const hasImages = images.length > 0

  const sidebarSize = `calc(${responsiveVal(300, 500, undefined, theme.breakpoints.values.lg)} + ${theme.page.horizontal} * 2)`

  return (
    <ScrollerProvider scrollSnapAlign='center'>
      <Row
        maxWidth={zoomed ? 'full' : 'lg'}
        disableGutters
        className={classes.row}
        breakoutLeft={variantMd === 'default' && !theme.appShell.containerSizingContent}
        sx={sxx(
          (theme) => ({
            bgcolor: 'background.paper',
            ...theme.applyStyles('light', {
              bgcolor: 'background.image',
            }),
          }),
          sx,
        )}
      >
        <MotionBox
          ref={rootRef}
          layout
          layoutDependency={zoomed}
          className={classes.root}
          sx={(theme) => ({
            willChange: 'transform',
            display: 'grid',
            gridTemplate: '"left" "right"',
            [theme.breakpoints.up('md')]: {
              '&:not(.variantMdOneColumn)': {
                gridTemplate: `"left right" / 1fr ${sidebarSize}`,
              },
            },
            '&.zoomed': {
              position: 'relative',
              zIndex: theme.zIndex.modal,
              translate: '0 calc(var(--zoom-offset) * -1)',
              [theme.breakpoints.up('md')]: {
                gridTemplateColumns: '1fr auto',
              },
              px: 0,
            },
          })}
        >
          <TrapFocus open={zoomed} disableRestoreFocus>
            <MotionBox
              layout
              layoutDependency={zoomed}
              className={classes.scrollerContainer}
              tabIndex={-1}
              sx={sxx(
                {
                  gridArea: 'left',
                  willChange: 'transform',
                  // The focus trap of the fullscreen gallery puts the focus here.
                  outline: 0,
                  height: 0, // https://stackoverflow.com/questions/44770074/css-grid-row-height-safari-bug
                  backgroundColor: theme.vars.palette.background.image,
                  position: 'relative',
                  paddingTop: `min(${ratio}, ${maxHeight})`,
                  [theme.breakpoints.down('md')]: {
                    width: '100%',
                  },
                  [theme.breakpoints.up('md')]: {
                    '&:not(.variantMdOneColumn)': {
                      height: `max(${dvh(90)}, 40vw)`,
                      '&.sticky': {
                        position: 'sticky',
                        top: theme.appShell.headerHeightMd,
                      },
                    },
                  },
                },
                zoomed && {
                  position: 'relative',
                  top: { xs: 0, md: 0 },
                  marginTop: 0,
                  paddingTop: dvh(100),
                },
              )}
              onLayoutAnimationComplete={() => {
                if (!zoomed) document.body.style.overflow = ''
              }}
            >
              {beforeScroller}
              <Scroller
                ref={scrollerRef}
                className={classes.scroller}
                hideScrollbar
                disableDrag={zoomIndex !== null}
                onMouseDown={onMouseDownScroller}
                onMouseUp={onMouseUpScroller}
                onPointerDown={onPointerDownScroller}
                onPointerMove={onPointerMoveScroller}
                onPointerUp={onPointerUpScroller}
                onPointerCancel={onPointerUpScroller}
                onScroll={() => {
                  if (zoomIndex !== null && !scale.isAnimating()) zoomOut()
                }}
                style={{ '--zoom-scale': scale, '--zoom-x': x, '--zoom-y': y } as MotionStyle}
                sx={sxx(
                  {
                    willChange: 'transform',
                    position: 'absolute',
                    top: 0,
                    width: '100%',
                    height: '100%',
                    gridAutoColumns: '100%',
                    gridTemplateRows: '100%',
                  },
                  disableZoom
                    ? {
                        cursor: 'auto',
                      }
                    : {
                        cursor: 'zoom-in',
                      },
                  zoomed && {
                    height: 'var(--client-size-y)',
                    cursor: 'inherit',
                  },
                  canZoomImage && {
                    // The browser scrolls to the next image. The pinch stays for the image zoom.
                    touchAction: 'pan-x',
                    '&, &.canGrab': { cursor: 'zoom-in' },
                  },
                  imageZoom &&
                    zoomIndex !== null && {
                      touchAction: 'none',
                      '&, &.canGrab': { cursor: 'grab' },
                      '&:active': { cursor: 'grabbing' },
                      [`& > :nth-of-type(${zoomIndex + 1})`]: {
                        overflow: 'hidden',
                        '& > picture': {
                          transform:
                            'translate(calc(-50% + var(--zoom-x) * 1px), calc(-50% + var(--zoom-y) * 1px)) scale(var(--zoom-scale))',
                        },
                      },
                    },
                )}
              >
                {images.map((image, idx) => (
                  <MotionImageAspect
                    // eslint-disable-next-line react/no-array-index-key
                    key={idx}
                    {...image}
                    layout
                    layoutDependency={zoomed}
                    loading={idx === 0 ? 'eager' : 'lazy'}
                    sx={sxx({ display: 'block', objectFit: 'contain' }, image.sx)}
                    // The browser paints the next file of an image when it is decoded, without an
                    // empty image in between.
                    decoding={zoomed ? 'sync' : image.decoding}
                    quality={zoomFiles.includes(image.src) ? 'zoom' : image.quality}
                    sizes={
                      zoomFiles.includes(image.src)
                        ? `${maxScale * 100}vw`
                        : { 0: '100vw', [theme.breakpoints.values.md]: zoomed ? '100vw' : '60vw' }
                    }
                    alt={image.alt || `Product Image ${idx}` || undefined}
                    dontReportWronglySizedImages
                  />
                ))}
              </Scroller>
              {afterScroller}
              <MotionBox
                layout='position'
                layoutDependency={zoomed}
                className={classes.topRight}
                sx={{
                  display: 'grid',
                  gridAutoFlow: 'column',
                  top: theme.spacings.sm,
                  gap: theme.spacings.xxs,
                  position: 'absolute',
                  right: theme.spacings.sm,
                }}
              >
                {canZoomImage && (
                  <Box
                    className={classes.zoomButtons}
                    sx={{
                      display: 'grid',
                      gridAutoFlow: 'column',
                      gap: theme.spacings.xxs,
                      paddingRight: theme.spacings.xxs,
                      // Outside the flow of topRight, so the fullscreen toggle keeps its position.
                      position: 'absolute',
                      right: '100%',
                    }}
                  >
                    <Fab
                      size='small'
                      className={classes.zoomOut}
                      disabled={zoomIndex === null}
                      onClick={() => zoomBy(1 / buttonScale, undefined, undefined, true)}
                      aria-label={t`Zoom out`}
                      sx={{ boxShadow: 6 }}
                    >
                      <IconSvg src={iconZoomOut} />
                    </Fab>
                    <Fab
                      size='small'
                      className={classes.zoomIn}
                      disabled={atMaxScale}
                      onClick={() => zoomBy(buttonScale, undefined, undefined, true)}
                      aria-label={t`Zoom in`}
                      sx={{ boxShadow: 6 }}
                    >
                      <IconSvg src={iconZoomIn} />
                    </Fab>
                  </Box>
                )}
                {!disableZoom && (
                  <Fab
                    size='small'
                    className={classes.toggleIcon}
                    disabled={!hasImages}
                    onClick={toggle}
                    aria-label='Toggle Fullscreen'
                    sx={{ boxShadow: 6 }}
                  >
                    {!zoomed ? (
                      <IconSvg src={iconFullscreen} />
                    ) : (
                      <IconSvg src={iconFullscreenExit} />
                    )}
                  </Fab>
                )}
              </MotionBox>
              <Box
                className={classes.centerLeft}
                sx={{
                  display: 'grid',
                  gridAutoFlow: 'row',
                  gap: theme.spacings.xxs,
                  position: 'absolute',
                  left: theme.spacings.sm,
                  top: 'calc(50% - 28px)',
                }}
              >
                <ScrollerButton
                  layout
                  layoutDependency={zoomed}
                  direction='left'
                  showButtons={showButtons}
                  size='small'
                  className={classes.sliderButtons}
                >
                  <IconSvg src={iconChevronLeft} />
                </ScrollerButton>
              </Box>
              <Box
                className={classes.centerRight}
                sx={{
                  display: 'grid',
                  gap: theme.spacings.xxs,
                  position: 'absolute',
                  right: theme.spacings.sm,
                  top: 'calc(50% - 28px)',
                }}
              >
                <ScrollerButton
                  layout
                  layoutDependency={zoomed}
                  direction='right'
                  showButtons={showButtons}
                  size='small'
                  className={classes.sliderButtons}
                >
                  <IconSvg src={iconChevronRight} />
                </ScrollerButton>
              </Box>

              <Box
                className={classes.bottomCenter}
                sx={{
                  display: 'flex',
                  gap: theme.spacings.xxs,
                  position: 'absolute',
                  bottom: theme.spacings.xxs,
                  justifyContent: 'center',
                  width: '100%',
                  pointerEvents: 'none',
                  '& > *': {
                    pointerEvents: 'all',
                  },
                }}
              >
                {sidebarGallery?.paginationVariant === 'THUMBNAILS_BOTTOM' ? (
                  <ScrollerThumbnails layoutDependency={zoomed} images={images} />
                ) : (
                  <ScrollerDots layout />
                )}
              </Box>
            </MotionBox>
          </TrapFocus>
          <Box
            ref={sidebarWrapperRef}
            className={classes.sidebarWrapper}
            sx={sxx(
              {
                width: { xs: '100%', md: sidebarSize },
                gridArea: 'right',
                boxSizing: 'content-box',
                display: 'grid',
                justifyItems: 'start',
                alignContent: 'center',
                position: 'relative',
              },
              zoomed && {
                // A breakpoint value, so it comes after the media queries of the width above.
                width: { xs: 'var(--sidebar-width)' },
                [theme.breakpoints.up('md')]: {
                  marginLeft: 'calc(var(--sidebar-width) * -1)',
                  left: 'var(--sidebar-width)',
                  marginTop: 'var(--zoom-offset)',
                  height: 'var(--sidebar-height)',
                },
              },
            )}
          >
            <MotionBox
              layout='position'
              layoutDependency={zoomed}
              className={classes.sidebar}
              sx={(theme) => ({
                boxSizing: 'border-box',
                width: '100%',
                '&:not(.variantMdOneColumn)': {
                  padding: `${theme.spacings.lg} ${theme.page.horizontal}`,
                  [theme.breakpoints.up('md')]: {
                    paddingLeft: theme.spacings.lg,
                  },
                },
              })}
            >
              {sidebar}
            </MotionBox>
          </Box>
        </MotionBox>
      </Row>
    </ScrollerProvider>
  )
}

SidebarGallery.selectors = selectors
