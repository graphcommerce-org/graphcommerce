// eslint-disable-next-line @next/next/no-document-import-in-page
import type { DocumentProps } from 'next/document'

/**
 * Browser translators move text nodes into `<font>` elements. React then calls removeChild or
 * insertBefore on a parent that no longer holds the node, and the page crashes. The patched methods
 * skip such a call: https://github.com/facebook/react/issues/11538#issuecomment-417504600
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function DocumentHeadStart(props: DocumentProps) {
  return (
    <script
      dangerouslySetInnerHTML={{
        __html: `(() => {
  const { removeChild, insertBefore } = Node.prototype
  Node.prototype.removeChild = function (child) {
    return child.parentNode === this ? removeChild.apply(this, arguments) : child
  }
  Node.prototype.insertBefore = function (node, reference) {
    return reference && reference.parentNode !== this ? node : insertBefore.apply(this, arguments)
  }
})()`,
      }}
    />
  )
}
