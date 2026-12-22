'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

import AboutLink from '@/components/AboutLink'
import AutoPlayVideo from '@/components/AutoPlayVideo'
import OsLogo from '@/components/OsLogo'
import { useSiteTransition } from '@/components/SiteTransition'
import { imageSrc, type SanityImageField } from '@/sanity/lib/image'

export type HomeSlide = {
  _key: string
  title?: string | null
  mediaType?: 'image' | 'video' | null
  image?: SanityImageField | null
  videoUrl?: string | null
  poster?: SanityImageField | null
  project?: {
    _id?: string | null
    title?: string | null
    slug?: string | null
  } | null
}

export type HomeData = {
  slides?: HomeSlide[] | null
}

function slideHasMedia(slide: HomeSlide) {
  if (slide.mediaType === 'video') return Boolean(slide.videoUrl)
  return Boolean(slide.image?.asset || slide.image?.url)
}

const HOME_RETURN_KEY = 'os-home-return'

function readStoredHomeReturn(): { scrollTop: number; slideIndex: number } | null {
  try {
    const raw = sessionStorage.getItem(HOME_RETURN_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { scrollTop?: number; slideIndex?: number }
    if (typeof parsed?.scrollTop !== 'number') return null
    return {
      scrollTop: parsed.scrollTop,
      slideIndex: typeof parsed.slideIndex === 'number' ? parsed.slideIndex : 0,
    }
  } catch {
    return null
  }
}

export default function Home({ home }: { home: HomeData | null }) {
  const { goProject, homeScrollRestore, clearHomeScrollRestore } = useSiteTransition()
  const slides = (home?.slides ?? []).filter(slideHasMedia)
  const total = slides.length
  const [activeIndex, setActiveIndex] = useState(0)
  const scrollRef = useRef<HTMLDivElement | null>(null)

  const updateActiveFromScroll = useCallback(() => {
    const root = scrollRef.current
    if (!root || total === 0) return

    // Switch when the next slide is about halfway into the viewport
    // (its top edge has reached the vertical midpoint).
    const mid = root.scrollTop + root.clientHeight / 2
    let best = 0

    const items = root.querySelectorAll<HTMLElement>('[data-slide-index]')
    for (const item of items) {
      const index = Number(item.dataset.slideIndex) || 0
      if (item.offsetTop <= mid) best = index
    }

    setActiveIndex(best)
  }, [total])

  useLayoutEffect(() => {
    const restore = homeScrollRestore ?? readStoredHomeReturn()
    const root = scrollRef.current
    if (!restore || !root) return

    let stopped = false
    let frames = 0
    let stable = 0
    let lastHeight = -1
    let raf = 0
    let applied = false

    const finish = () => {
      if (stopped) return
      stopped = true
      cancelAnimationFrame(raf)
      try {
        sessionStorage.removeItem(HOME_RETURN_KEY)
      } catch {
        /* ignore */
      }
      clearHomeScrollRestore()
      updateActiveFromScroll()
    }

    const apply = () => {
      const el = scrollRef.current
      if (!el) return false
      el.style.scrollSnapType = 'none'
      el.scrollTop = restore.scrollTop
      const max = el.scrollHeight - el.clientHeight
      const locked = max + 2 >= restore.scrollTop && Math.abs(el.scrollTop - restore.scrollTop) < 2
      if (locked) applied = true
      return locked
    }

    setActiveIndex(restore.slideIndex)
    apply()

    const observer = new ResizeObserver(() => {
      if (!stopped) apply()
    })
    observer.observe(root)

    const releaseOnInput = () => {
      if (applied) finish()
    }
    root.addEventListener('wheel', releaseOnInput, { passive: true })
    root.addEventListener('touchstart', releaseOnInput, { passive: true })

    const tick = () => {
      if (stopped) return
      const el = scrollRef.current
      const height = el?.scrollHeight ?? 0
      const locked = apply()
      if (locked && height === lastHeight) stable += 1
      else stable = 0
      lastHeight = height
      frames += 1
      // Safari lays out images late and then clamps or anchors scroll to the top
      if ((locked && stable >= 10) || frames > 150) {
        if (el) el.style.scrollSnapType = ''
        observer.disconnect()
        finish()
        return
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      stopped = true
      cancelAnimationFrame(raf)
      observer.disconnect()
      root.removeEventListener('wheel', releaseOnInput)
      root.removeEventListener('touchstart', releaseOnInput)
      if (scrollRef.current) scrollRef.current.style.scrollSnapType = ''
    }
  }, [homeScrollRestore, clearHomeScrollRestore, updateActiveFromScroll])

  useEffect(() => {
    const root = scrollRef.current
    if (!root) return

    updateActiveFromScroll()
    root.addEventListener('scroll', updateActiveFromScroll, { passive: true })
    window.addEventListener('resize', updateActiveFromScroll)

    return () => {
      root.removeEventListener('scroll', updateActiveFromScroll)
      window.removeEventListener('resize', updateActiveFromScroll)
    }
  }, [updateActiveFromScroll, slides.length])

  const activeSlide = slides[activeIndex]
  const activeTitle =
    activeSlide?.title?.trim() || activeSlide?.project?.title?.trim() || ''

  if (total === 0) {
    return (
      <div className="flex h-[100dvh] w-full items-center justify-center bg-black text-white">
        <p className="text-sm tracking-wide">Add images or videos in Sanity → Home Page</p>
      </div>
    )
  }

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-black text-white">
      <div className="pointer-events-none absolute inset-x-0 top-5 z-20 flex justify-center mix-blend-difference md:top-8 4xl:top-10">
        <AboutLink aria-label="About" className="pointer-events-auto hover:opacity-60">
          <OsLogo className="h-5 w-auto md:h-[1.35rem] 4xl:h-10" />
        </AboutLink>
      </div>

      <div className="pointer-events-none absolute left-4 top-1/2 z-30 flex -translate-y-1/2 items-center mix-blend-difference md:left-7 4xl:left-15">
        <span className="block max-w-[40vw] text-xs tracking-wide text-white md:text-sm 4xl:text-2xl">
          {activeTitle}
        </span>
      </div>

      <div className="pointer-events-none absolute right-4 top-1/2 z-30 flex -translate-y-1/2 items-center mix-blend-difference md:right-7 4xl:right-15">
        <span className="block text-xs tracking-wide text-white md:text-sm 4xl:text-2xl">
          {activeIndex + 1}/{total}
        </span>
      </div>

      <div
        ref={scrollRef}
        className="h-full w-full snap-y snap-mandatory overflow-y-auto overscroll-none [overflow-anchor:none] md:snap-none"
      >
        {slides.map((slide, index) => {
          const slug = slide.project?.slug
          const href = slug ? `/projects/${slug}` : null
          const isVideo = slide.mediaType === 'video' && slide.videoUrl
          const alt = slide.image?.alt || slide.title || slide.project?.title || 'Project media'

          const imgSrc = imageSrc(slide.image, { width: 2560, quality: 85 })
          const posterSrc = imageSrc(slide.poster, { width: 1600, quality: 70 }) || undefined

          const media = isVideo ? (
            <AutoPlayVideo
              className="pointer-events-none block h-full w-full object-cover md:h-auto md:object-contain"
              src={slide.videoUrl!}
              poster={posterSrc}
              playKey={slide._key}
              preload={index === 0 ? 'auto' : 'metadata'}
              aria-label={alt}
            />
          ) : imgSrc ? (
            <Image
              src={imgSrc}
              alt={alt}
              width={2560}
              height={1600}
              priority={index === 0}
              className="block h-full w-full object-cover md:h-auto md:w-full md:object-contain"
              sizes="100vw"
            />
          ) : null

          return (
            <section
              key={slide._key}
              data-slide-index={index}
              className="relative h-[100dvh] w-full shrink-0 snap-start snap-always leading-none md:h-auto md:snap-align-none"
            >
              {href ? (
                <Link
                  href={href}
                  prefetch
                  className="block h-full w-full leading-none md:h-auto"
                  aria-label={slide.title || slide.project?.title || 'Open project'}
                  onClick={(event) => {
                    event.preventDefault()
                    goProject(href, {
                      scrollTop: scrollRef.current?.scrollTop ?? 0,
                      slideIndex: index,
                    })
                  }}
                >
                  {media}
                </Link>
              ) : (
                <div className="block h-full w-full leading-none md:h-auto">{media}</div>
              )}
            </section>
          )
        })}
      </div>
    </div>
  )
}
