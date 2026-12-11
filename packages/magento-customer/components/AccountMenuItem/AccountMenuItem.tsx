import type { ImageProps } from '@graphcommerce/image'
import type { ButtonProps } from '@graphcommerce/next-ui'
import {
  Button,
  extendableComponent,
  iconChevronRight,
  IconSvg,
  responsiveVal,
  sxx,
} from '@graphcommerce/next-ui'
import type { SxProps, Theme } from '@mui/material'
import { ListItem, ListItemIcon, ListItemText } from '@mui/material'
import type React from 'react'

export type AccountMenuItemProps = {
  iconSrc: ImageProps['src']
  title: React.ReactNode
  subtitle?: React.ReactNode
  endIcon?: React.ReactNode
  sx?: SxProps<Theme>
} & Omit<ButtonProps, 'endIcon' | 'startIcon' | 'title'> &
  OwnerState

type OwnerState = { noBorderBottom?: boolean }
const name = 'AccountMenuItem'
const parts = ['root', 'icon'] as const
const { withState } = extendableComponent<OwnerState, typeof name, typeof parts>(name, parts)

export function AccountMenuItem(props: AccountMenuItemProps) {
  const {
    title,
    subtitle,
    iconSrc,
    endIcon,
    href,
    disabled,
    noBorderBottom = false,
    sx = [],
    ...buttonProps
  } = props
  const classes = withState({ noBorderBottom })

  return (
    <Button
      href={href}
      disabled={disabled}
      className={classes.root}
      sx={sxx(
        (theme) => ({
          width: '100%',
          height: responsiveVal(88, 104),
          padding: 0,
          borderRadius: 0,
          background: theme.vars.palette.background.paper,
          '&:hover': {
            background: theme.vars.palette.background.default,
          },
          '&:disabled': {
            background: theme.vars.palette.background.default,
          },
          '&:focus': {
            // fix: disableElevation does not work when button is focused
            boxShadow: 'none',
          },
          '&:not(.noBorderBottom)': {
            borderBottom: `1px solid ${theme.vars.palette.divider}`,
          },
        }),
        sx,
      )}
      {...buttonProps}
    >
      <ListItem disableGutters>
        <ListItemIcon
          className={classes.icon}
          sx={(theme) => ({
            paddingRight: theme.spacings.xs,
          })}
        >
          <IconSvg src={iconSrc} size='large' />
        </ListItemIcon>
        <ListItemText
          primary={title}
          secondary={subtitle}
          slotProps={{
            primary: { sx: { typography: 'subtitle1' } },

            secondary: {
              sx: {
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'elipsis',
              },
            },
          }}
        />
        {endIcon ?? <IconSvg src={iconChevronRight} />}
      </ListItem>
    </Button>
  )
}
