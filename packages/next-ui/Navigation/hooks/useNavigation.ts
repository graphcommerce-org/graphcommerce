import type { MotionValue } from 'motion/react'
import { motionValue } from 'motion/react'
import type React from 'react'
import { createContext, useContext } from 'react'

export type NavigationId = string | number
export type NavigationPath = NavigationId[]
export type NavigationRender = React.FC<
  (NavigationNodeComponent | NavigationNodeHref) & { children?: React.ReactNode }
>

export type UseNavigationSelection = MotionValue<NavigationPath | false>

export type NavigationOnClose = (
  event?: React.MouseEvent<HTMLAnchorElement>,
  href?: string | undefined,
) => void
export type NavigationContextType = {
  selection: UseNavigationSelection
  items: NavigationNode[]
  hideRootOnNavigate: boolean
  animating: MotionValue<boolean>
  closing: MotionValue<boolean>
  serverRenderDepth: number
  animationDuration: number
}

type NavigationNodeBase = {
  type?: NavigationNodeType
  id: NavigationId
}

export enum NavigationNodeType {
  LINK,
  BUTTON,
  COMPONENT,
}

export type NavigationNodeHref = NavigationNodeBase & {
  name: React.ReactNode
  href: string
}

export type NavigationNodeButton = NavigationNodeBase & {
  name: React.ReactNode
  type: NavigationNodeType.BUTTON
  href?: string
  childItems: NavigationNode[]
}

export type NavigationNodeComponent = NavigationNodeBase & {
  type: NavigationNodeType.COMPONENT
  component: React.ReactNode
}

export type NavigationNode = NavigationNodeHref | NavigationNodeButton | NavigationNodeComponent

export function isNavigationHref(node: NavigationNodeBase): node is NavigationNodeHref {
  return 'href' in node && node.type !== NavigationNodeType.BUTTON
}

export function isNavigationButton(node: NavigationNodeBase): node is NavigationNodeButton {
  return (
    node.type === NavigationNodeType.BUTTON && (node as NavigationNodeButton).childItems?.length > 0
  )
}

export function isNavigationComponent(node: NavigationNodeBase): node is NavigationNodeComponent {
  return node.type === NavigationNodeType.COMPONENT && 'component' in node
}

export const NavigationContext = createContext(undefined as unknown as NavigationContextType)

export function useNavigation() {
  return useContext(NavigationContext)
}

const navigationSelection: UseNavigationSelection = motionValue<NavigationPath | false>(false)

/**
 * To prevent excessive rerenders we're not using plain React useState, but we're using a reactive
 * motion value (could easily be any other reactive variable like Zustand, MobX, etc).
 *
 * Every call returns the same selection, so any component can read or change the open menu.
 *
 * Usage:
 *
 * ```tsx
 * const selection = useNavigationSelection()
 *
 * function onClose() {
 *   selection.set(false)
 * }
 *
 * function openRoot() {
 *   selection.set([])
 * }
 *
 * function openPath() {
 *   selection.set(['my-path'])
 * }
 * ```
 */

export function useNavigationSelection(): UseNavigationSelection {
  return navigationSelection
}
