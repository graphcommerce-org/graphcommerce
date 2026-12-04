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
import { dvh } from '@graphcommerce/framer-utils'
import { sidebarGallery } from '@graphcommerce/next-config/config'
import { sxx } from '@graphcommerce/next-ui'
import type { SxProps, Theme } from '@mui/material'
import { Box, Fab, styled, Unstable_TrapFocus as TrapFocus, useTheme } from '@mui/material'
import { m, useDomEvent, useMotionValue } from 'motion/react'
import { useRouter } from 'next/router'
import type React from 'react'
import { useCallback, useEffect, useRef } from 'react'
import { iconChevronLeft, iconChevronRight, iconFullscreen, iconFullscreenExit } from '../icons'
import { IconSvg } from '../IconSvg'
import { Row } from '../Row/Row'
import { extendableComponent } from '../Styles'
import { responsiveVal } from '../Styles/responsiveVal'

const MotionBox = styled(m.div)({})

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
  const sidebarWrapperRef = useRef<HTMLDivElement>(null)
  const router = useRouter()
  const prevRoute = usePrevPageRouter()
  // const classes = useMergedClasses(useStyles({ clientHeight, aspectRatio }).classes, props.classes)

  const route = `#${routeHash}`
  // We're using the URL to manage the state of the gallery. A page that opens with #gallery has no
  // previous page and renders without zoom, the same as the server render.
  const zoomed = router.asPath.endsWith(route) && Boolean(prevRoute?.pathname)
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
  // do not change the measurement. The sidebar keeps its height from before the zoom, so its content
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
      root.style.setProperty('--sidebar-height', `${sidebarWrapperRef.current.offsetHeight}px`)
    }
  }, [zoomed])

  useEffect(() => {
    measureZoomOffsets()
    window.addEventListener('resize', measureZoomOffsets)
    return () => window.removeEventListener('resize', measureZoomOffsets)
  }, [measureZoomOffsets])

  const toggle = () => {
    if (disableZoom) {
      return
    }
    if (!zoomed) {
      measureZoomOffsets()
      // eslint-disable-next-line @typescript-eslint/no-floating-promises
      router.push(route, undefined, { shallow: true })
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      router.back()
    }
  }

  const classes = withState({ zoomed, disableZoom, sticky: !disableSticky, variantMd })
  const theme = useTheme()
  const windowRef = useRef(typeof window !== 'undefined' ? window : null)

  const handleEscapeKey = (e: KeyboardEvent | Event) => {
    if (zoomed && (e as KeyboardEvent)?.key === 'Escape') toggle()
  }

  const dragStart = useMotionValue<number>(0)
  const onMouseDownScroller: React.MouseEventHandler<HTMLDivElement> = (e) => {
    if (dragStart.get() === e.clientX) return
    dragStart.set(e.clientX)
  }
  const onMouseUpScroller: React.MouseEventHandler<HTMLDivElement> = (e) => {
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
          <TrapFocus open={zoomed}>
            <MotionBox
              layout
              layoutDependency={zoomed}
              className={classes.scrollerContainer}
              sx={sxx(
                {
                  gridArea: 'left',
                  willChange: 'transform',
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
                className={classes.scroller}
                hideScrollbar
                onMouseDown={onMouseDownScroller}
                onMouseUp={onMouseUpScroller}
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
                    sizes={{
                      0: '100vw',
                      [theme.breakpoints.values.md]: zoomed ? '100vw' : '60vw',
                    }}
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
                [theme.breakpoints.up('md')]: {
                  marginLeft: `calc((${responsiveVal(300, 500, undefined, theme.breakpoints.values.lg)} + ${
                    theme.page.horizontal
                  } * 2) * -1)`,
                  left: `calc(${responsiveVal(300, 500, undefined, theme.breakpoints.values.lg)} + ${
                    theme.page.horizontal
                  } * 2)`,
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
