import { useRouter } from 'next/router'
import { PreviewModeDisabled } from './PreviewModeDisabled'
import { PreviewModeEnabled } from './PreviewModeEnabled'

export function PreviewMode() {
  const router = useRouter()

  return router.isPreview ? <PreviewModeEnabled /> : <PreviewModeDisabled />
}
