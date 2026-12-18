import type { Breakpoint } from '@mui/material'

export {}

declare module '@mui/material/styles' {
  interface TypeBackground {
    image: string
  }

  interface ThemeSpacings {
    xxs: string
    xs: string
    sm: string
    md: string
    lg: string
    xl: string
    xxl: string
  }

  interface ThemePageOptions {
    horizontal: string
    vertical: string
  }

  interface ThemePage {
    horizontal: string | number
    vertical: string | number
  }

  interface ThemeAppShell {
    beforeHeaderHeightSm?: string
    beforeHeaderHeightMd?: string
    headerHeightSm: string
    headerHeightMd: string
    appBarHeightMd: string
    appBarInnerHeightMd: string
    containerSizingShell: false | Breakpoint | undefined
    containerSizingContent: false | Breakpoint | undefined
  }

  interface ThemeOptions {
    spacings: ThemeSpacings
    page: ThemePageOptions
    appShell: ThemeAppShell

    // todo: should be cleaned up to be compatible with the default mui-styles
    shape: { borderRadius: number }
  }
  interface Theme {
    spacings: ThemeSpacings
    page: ThemePage
    appShell: ThemeAppShell

    // todo: should be cleaned up to be compatible with the default mui-styles
    shape: { borderRadius: number }
  }
}
