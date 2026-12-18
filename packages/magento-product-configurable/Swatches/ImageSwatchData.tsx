import { Image } from '@graphcommerce/image'
import { extendableComponent, responsiveVal, sxx } from '@graphcommerce/next-ui'
import type { SxProps, Theme } from '@mui/material'
import { Box } from '@mui/material'
import type { ImageSwatchDataFragment } from './ImageSwatchData.gql'
import type { SwatchDataProps } from './types'

export type ImageSwatchDataProps = ImageSwatchDataFragment &
  SwatchDataProps & { sx?: SxProps<Theme> }

type OwnerState = Pick<SwatchDataProps, 'size'>
const name = 'ColorSwatchData'
const parts = ['root', 'image', 'label'] as const
const { withState } = extendableComponent<OwnerState, typeof name, typeof parts>(name, parts)

export function ImageSwatchData(props: ImageSwatchDataProps) {
  const { value, thumbnail, store_label, size, sx = [] } = props

  const classes = withState({ size })

  return (
    <Box
      sx={sxx(
        (theme) => ({
          '& .image': {
            height: responsiveVal(40, 80),
            width: responsiveVal(40, 80),
            border: `3px solid ${theme.vars.palette.divider}`,
            boxSizing: 'border-box',
            borderRadius: '50%',
            objectFit: 'cover',
          },
          '&.small .image': {
            width: 20,
            height: 20,
          },
        }),
        sx,
      )}
    >
      {thumbnail ? (
        <Image
          src={thumbnail}
          quality='product'
          width={size === 'small' ? 20 : 40}
          height={size === 'small' ? 20 : 40}
          layout='fixed'
          alt={value ?? ''}
          className={classes.image}
        />
      ) : (
        <div className={classes.image}>{store_label}</div>
      )}
    </Box>
  )
}
