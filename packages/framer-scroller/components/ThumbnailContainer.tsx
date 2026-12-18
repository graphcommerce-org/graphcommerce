import { sxx } from '@graphcommerce/next-ui'
import type { SxProps, Theme } from '@mui/material'
import { styled } from '@mui/material'
import type { MotionNodePanHandlers } from 'motion/react'
import { m } from 'motion/react'
import type React from 'react'
import { useRef } from 'react'

const MotionBox = styled(m.div)({})

export type ThumbnailContainerProps = {
  children: React.ReactNode
  sx?: SxProps<Theme>
  layoutDependency: boolean
}

export function ThumbnailContainer(props: ThumbnailContainerProps) {
  const { children, sx, layoutDependency } = props
  const containerRef = useRef<HTMLDivElement>(null)
  const onPan: MotionNodePanHandlers['onPan'] = (_, info) => {
    containerRef.current?.scrollBy({ left: -info.delta.x })
  }

  return (
    <MotionBox
      ref={containerRef}
      onPan={onPan}
      layoutDependency={layoutDependency}
      sx={sxx(
        {
          padding: '4px',
          userSelect: 'none',
          cursor: 'grab',
          overflow: 'none',
          overflowX: 'auto',
          display: 'flex',
          scrollbarWidth: 'none',
          '&::-webkit-scrollbar': { display: 'none' },
        },
        sx,
      )}
    >
      {children}
    </MotionBox>
  )
}
