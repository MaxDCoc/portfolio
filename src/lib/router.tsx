import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react'
import type { Lang } from '../content/types'
import { gsap, ScrollTrigger, scrollToId, scrollToY } from './smooth'
import { prefersReducedMotion } from './motion'
import { landing, parsePath, pathFor, withLang, type Route } from './paths'

export { landing, parsePath, pathFor, withLang }
export type { Route }

interface RouterContextValue {
  route: Route
  navigate: (to: string, opts?: { replace?: boolean }) => void
}

const RouterContext = createContext<RouterContextValue | null>(null)

export function useRouter(): RouterContextValue {
  const ctx = useContext(RouterContext)
  if (!ctx) throw new Error('useRouter must be used inside <RouterProvider>')
  return ctx
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [route, setRoute] = useState<Route>(() => parsePath(window.location.pathname))
  const routeRef = useRef(route)
  routeRef.current = route
  const curtainRef = useRef<HTMLDivElement>(null)
  const busyRef = useRef(false)
  const pendingScroll = useRef<number | string | null>(null)

  useEffect(() => {
    history.scrollRestoration = 'manual'
  }, [])

  const commit = useCallback((url: string, replace: boolean) => {
    const [path, hash] = url.split('#')
    if (replace) {
      history.replaceState(null, '', url)
    } else {
      history.replaceState({ ...history.state, y: window.scrollY }, '')
      history.pushState(null, '', url)
    }
    pendingScroll.current = hash ? `#${hash}` : 0
    setRoute(parsePath(path))
  }, [])

  const navigate = useCallback(
    (to: string, opts: { replace?: boolean } = {}) => {
      if (busyRef.current) return
      const current = routeRef.current
      const [path, hash] = to.split('#')
      const next = parsePath(path)
      const sameSlug = next.name === 'case' && current.name === 'case' && next.slug === current.slug
      const samePage = next.name === current.name && next.lang === current.lang && (next.name !== 'case' || sameSlug)

      // Same page: just scroll (section links on the home page).
      if (samePage && next.name === 'home') {
        if (hash) {
          history.replaceState(null, '', to)
          scrollToId(hash)
        } else {
          scrollToY(0)
        }
        return
      }

      // Language switch on the same page: swap content without the curtain.
      const langOnly = next.name === current.name && next.lang !== current.lang && (next.name !== 'case' || sameSlug)
      const curtain = curtainRef.current
      if (langOnly || prefersReducedMotion() || !curtain) {
        commit(to, !!opts.replace)
        return
      }

      busyRef.current = true
      const h = window.innerHeight * 1.1
      gsap
        .timeline({
          onComplete: () => {
            busyRef.current = false
            gsap.set(curtain, { autoAlpha: 0 })
          },
        })
        .set(curtain, { autoAlpha: 1, y: h })
        .to(curtain, { y: 0, duration: 0.55, ease: 'power3.inOut' })
        .call(() => commit(to, !!opts.replace))
        .to(curtain, { y: -h, duration: 0.65, ease: 'power3.inOut' }, '+=0.08')
    },
    [commit],
  )

  useEffect(() => {
    const onPop = () => {
      pendingScroll.current = (history.state as { y?: number } | null)?.y ?? 0
      setRoute(parsePath(window.location.pathname))
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  // After the new page mounts, restore or reset the scroll position.
  useLayoutEffect(() => {
    const target = pendingScroll.current
    pendingScroll.current = null
    if (target === null) return
    const id = requestAnimationFrame(() => {
      if (typeof target === 'string') scrollToId(target.slice(1))
      else scrollToY(target, true)
      ScrollTrigger.refresh()
    })
    return () => cancelAnimationFrame(id)
  }, [route])

  const value = useMemo(() => ({ route, navigate }), [route, navigate])

  return (
    <RouterContext.Provider value={value}>
      {children}
      <div ref={curtainRef} className="curtain" aria-hidden="true" />
    </RouterContext.Provider>
  )
}

interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  /** Language-agnostic path such as "/" or "/work/lockit". */
  to: string
  hash?: string
  lang?: Lang
}

/** Client-side link that keeps the current language and respects modifier clicks. */
export function Link({ to, hash, lang, onClick, children, ...rest }: LinkProps) {
  const { route, navigate } = useRouter()
  const href = withLang(to, lang ?? route.lang) + (hash ? `#${hash}` : '')

  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    if (rest.target && rest.target !== '_self') return
    e.preventDefault()
    navigate(href)
  }

  return (
    <a href={href} onClick={handle} {...rest}>
      {children}
    </a>
  )
}
