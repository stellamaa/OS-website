'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { usePathname, useRouter } from 'next/navigation'

const FADE_MS = 280

type HomeReturnState = {
  scrollTop: number
  slideIndex: number
}

type SiteTransitionValue = {
  goAbout: () => void
  leaveAbout: () => void
  goProject: (
    href: string,
    chrome: {
      title?: string
      counter?: string
      scrollTop?: number
      slideIndex?: number
    },
  ) => void
  leaveProject: () => void
  softNavigate: (href: string) => void
  homeScrollRestore: HomeReturnState | null
  clearHomeScrollRestore: () => void
}

const SiteTransitionContext = createContext<SiteTransitionValue | null>(null)

export function useSiteTransition() {
  const ctx = useContext(SiteTransitionContext)
  if (!ctx) {
    throw new Error('useSiteTransition must be used within SiteTransition')
  }
  return ctx
}

function isAboutPath(pathname: string) {
  return /\/about\/?$/.test(pathname)
}

function isProjectPath(pathname: string) {
  return /\/projects\//.test(pathname)
}

function pathMatches(pathname: string, href: string) {
  const target = href.split('?')[0]?.replace(/\/$/, '') || '/'
  const current = pathname.replace(/\/$/, '') || '/'
  return current === target
}

function removeOverlay(overlay: HTMLElement | null) {
  overlay?.remove()
}

/** cloneNode does not copy scroll offsets — mirror them so the fade matches what's on screen */
function copyScrollPositions(from: Element, to: Element) {
  if (from instanceof HTMLElement && to instanceof HTMLElement) {
    if (from.scrollTop) to.scrollTop = from.scrollTop
    if (from.scrollLeft) to.scrollLeft = from.scrollLeft
  }
  const fromKids = from.children
  const toKids = to.children
  const len = Math.min(fromKids.length, toKids.length)
  for (let i = 0; i < len; i++) {
    const a = fromKids[i]
    const b = toKids[i]
    if (a && b) copyScrollPositions(a, b)
  }
}

export default function SiteTransition({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const onAbout = isAboutPath(pathname)
  const onProject = isProjectPath(pathname)

  const [homeScrollRestore, setHomeScrollRestore] = useState<HomeReturnState | null>(
    null,
  )
  const shellRef = useRef<HTMLDivElement | null>(null)
  const busyRef = useRef(false)
  const homeReturnRef = useRef<HomeReturnState | null>(null)
  const overlayRef = useRef<HTMLElement | null>(null)
  const fadeTimerRef = useRef<number | null>(null)
  const pendingHrefRef = useRef<string | null>(null)

  const clearHomeScrollRestore = useCallback(() => {
    setHomeScrollRestore(null)
  }, [])

  const clearFadeTimer = useCallback(() => {
    if (fadeTimerRef.current != null) {
      window.clearTimeout(fadeTimerRef.current)
      fadeTimerRef.current = null
    }
  }, [])

  const finishOverlay = useCallback(() => {
    clearFadeTimer()
    removeOverlay(overlayRef.current)
    overlayRef.current = null
    pendingHrefRef.current = null
    busyRef.current = false
  }, [clearFadeTimer])

  // Once the new route paints, dissolve the frozen outgoing page
  useEffect(() => {
    const href = pendingHrefRef.current
    const overlay = overlayRef.current
    if (!href || !overlay) return
    if (!pathMatches(pathname, href)) return

    const kick = requestAnimationFrame(() => {
      overlay.style.opacity = '0'
      fadeTimerRef.current = window.setTimeout(() => {
        finishOverlay()
      }, FADE_MS + 40)
    })

    return () => cancelAnimationFrame(kick)
  }, [pathname, finishOverlay])

  useEffect(() => {
    return () => {
      clearFadeTimer()
      removeOverlay(overlayRef.current)
      overlayRef.current = null
    }
  }, [clearFadeTimer])

  const softNavigate = useCallback(
    (href: string) => {
      if (busyRef.current) return
      if (pathMatches(pathname, href)) return

      busyRef.current = true
      pendingHrefRef.current = href
      clearFadeTimer()
      removeOverlay(overlayRef.current)
      overlayRef.current = null

      const shell = shellRef.current
      if (shell) {
        const clone = shell.cloneNode(true) as HTMLElement
        clone.setAttribute('aria-hidden', 'true')
        clone.style.cssText = [
          'position:fixed',
          'inset:0',
          'z-index:9999',
          'pointer-events:none',
          'margin:0',
          'opacity:1',
          `transition:opacity ${FADE_MS}ms cubic-bezier(0.4, 0, 0.2, 1)`,
          'overflow:hidden',
        ].join(';')
        document.body.appendChild(clone)
        copyScrollPositions(shell, clone)
        // Freeze media inside the snapshot so it doesn't keep playing under the fade
        clone.querySelectorAll('video').forEach((video) => {
          try {
            video.pause()
          } catch {
            /* ignore */
          }
        })
        overlayRef.current = clone
      }

      // Keep the outgoing scroll position while the overlay covers the handoff
      router.push(href, { scroll: false })

      // Safety: never leave clicks locked if the route change stalls
      fadeTimerRef.current = window.setTimeout(() => {
        finishOverlay()
      }, 2000)
    },
    [pathname, router, clearFadeTimer, finishOverlay],
  )

  const goAbout = useCallback(() => {
    if (onAbout) return
    softNavigate('/about')
  }, [onAbout, softNavigate])

  const leaveAbout = useCallback(() => {
    if (!onAbout) return
    softNavigate('/home')
  }, [onAbout, softNavigate])

  const goProject = useCallback(
    (
      href: string,
      chrome: {
        title?: string
        counter?: string
        scrollTop?: number
        slideIndex?: number
      },
    ) => {
      homeReturnRef.current = {
        scrollTop: chrome.scrollTop ?? 0,
        slideIndex: chrome.slideIndex ?? 0,
      }
      try {
        sessionStorage.setItem(
          'os-home-return',
          JSON.stringify(homeReturnRef.current),
        )
      } catch {
        /* ignore */
      }
      softNavigate(href)
    },
    [softNavigate],
  )

  const leaveProject = useCallback(() => {
    if (!onProject) return
    const saved = homeReturnRef.current
    if (saved) setHomeScrollRestore(saved)
    softNavigate('/home')
  }, [onProject, softNavigate])

  useEffect(() => {
    router.prefetch('/about')
    router.prefetch('/home')
  }, [router])

  const contextValue = useMemo(
    () => ({
      goAbout,
      leaveAbout,
      goProject,
      leaveProject,
      softNavigate,
      homeScrollRestore,
      clearHomeScrollRestore,
    }),
    [
      goAbout,
      leaveAbout,
      goProject,
      leaveProject,
      softNavigate,
      homeScrollRestore,
      clearHomeScrollRestore,
    ],
  )

  return (
    <SiteTransitionContext.Provider value={contextValue}>
      <div ref={shellRef} className="relative min-h-full flex-1">
        {children}
      </div>
    </SiteTransitionContext.Provider>
  )
}
