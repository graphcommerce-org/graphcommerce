// managed by: graphcommerce
// to modify this file, change it to managed by: local

export { proxy } from '@graphcommerce/next-ui/proxy'

export const config = {
  matcher: [
    // With i18n, Next puts a required locale segment before each matcher.
    // '/' matches the locale roots.
    '/',
    /*
     * Match all request paths except static assets (_next/static, _next/image,
     * api routes, and files with extensions like .png, .js, .css, etc.).
     * Further filtering is handled by proxy plugins.
     */
    '/((?!api|_next/static|_next/image|.*\\..*).*)',
  ],
}
