declare module 'next/navigation' {
  /**
   * Hook for accessing the Next.js router.
   */
  export function useRouter(): {
    push(href: string): Promise<void>
    replace(href: string): Promise<void>
    back(): void
    forward(): void
    refresh(): void
    prefetch(href: string): Promise<void>
    pathname: string
    query: Record<string, string | string[]>
    asPath: string
    isFallback: boolean
    isPreview: boolean
    basePath: string
    locale?: string
    locales?: string[]
    defaultLocale?: string
  }

  /**
   * Hook for accessing the current pathname.
   */
  export function usePathname(): string

  /**
   * Hook for accessing search params.
   */
  export function useSearchParams(): URLSearchParams

  /**
   * Hook for accessing the current router locale.
   */
  export function useLocale(): string

  /**
   * Link component for client-side navigation.
   */
  export function Link(props: {
    href: string
    replace?: boolean
    scroll?: boolean
    prefetch?: boolean
    children: React.ReactNode
    [key: string]: any
  }): React.ReactElement

  /**
   * Redirect function for server-side redirects.
   */
  export function redirect(url: string, type?: 'push' | 'replace'): never

  /**
   * Permanent redirect function for server-side redirects.
   */
  export function permanentRedirect(url: string, type?: 'push' | 'replace'): never
}