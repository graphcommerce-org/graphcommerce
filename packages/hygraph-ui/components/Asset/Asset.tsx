import type { ImageProps } from '@graphcommerce/image'
import { Image } from '@graphcommerce/image'
import type { SxProps, Theme } from '@mui/material'
import { styled } from '@mui/material'
import type { VideoHTMLAttributes } from 'react'
import { memo } from 'react'
import type { AssetFragment } from './Asset.gql'

export type { AssetFragment } from './Asset.gql'

function isImage(asset: AssetFragment) {
  return !!(asset.width && asset.height) || !!asset.mimeType?.startsWith('image/')
}

export type AssetProps = {
  asset: AssetFragment
  sx?: SxProps<Theme>
  videoProps?: VideoHTMLAttributes<HTMLVideoElement>
} & Omit<ImageProps, 'src' | 'width' | 'height' | 'alt' | 'sx'>

const Video = styled('video')({})

export const Asset = memo<AssetProps>((props) => {
  const { asset, sx = [], unoptimized, videoProps, ...imgProps } = props

  if (isImage(asset)) {
    const { url, height, mimeType, size, width, alt, ...assetProps } = asset
    return (
      <Image
        src={url}
        height={height ?? 0}
        width={width ?? 0}
        alt={alt ?? undefined}
        {...imgProps}
        {...assetProps}
        unoptimized={unoptimized ?? mimeType === 'image/svg+xml'}
        sx={sx}
      />
    )
  }
  if (asset.mimeType === 'video/mp4') {
    return (
      <Video
        src={asset.url}
        autoPlay
        muted
        loop
        playsInline
        disableRemotePlayback
        sx={sx}
        {...videoProps}
      />
    )
  }
  if (process.env.NODE_ENV !== 'production') return <div>{asset.mimeType} not supported</div>
  return null
})
