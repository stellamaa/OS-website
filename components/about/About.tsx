'use client'

import Image from 'next/image'
import { useCallback, useEffect, useRef, useState } from 'react'

import { useSiteTransition } from '@/components/SiteTransition'
import { imageSrc, type SanityImageField } from '@/sanity/lib/image'
import OficinaSateliteLogo from './OficinaSateliteLogo'

export type AboutProjectItem = {
  _id: string
  number?: string | null
  title?: string | null
  description?: string | null
  image?: SanityImageField | null
}

export type AboutData = {
  _id?: string
  tagline?: string | null
}

const CONTACT_LINKS = [
  { label: 'Comissions', href: 'mailto:hello@oficinasatelite.com' },
  { label: 'Press', href: 'mailto:press@oficinasatelite.com' },
  { label: 'Applications', href: 'mailto:applications@oficinasatelite.com' },
] as const

function isDesktopViewport() {
  return typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches
}

export default function About({
  about,
  projects,
}: {
  about?: AboutData | null
  projects: AboutProjectItem[]
}) {
  const tagline =
    about?.tagline?.trim() ||
    'is an architecture studio based in Barcelona, Spain.'
  const { leaveAbout } = useSiteTransition()
  const [activeId, setActiveId] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement | null>(null)

  const updateActiveFromScroll = useCallback(() => {
    if (isDesktopViewport()) return

    const root = scrollRef.current
    if (!root) return

    // Stay white at the top of the list
    if (root.scrollTop < 16) {
      setActiveId(null)
      return
    }

    const rootRect = root.getBoundingClientRect()
    const targetY = rootRect.top + Math.min(120, rootRect.height * 0.28)

    let bestId: string | null = null
    let bestDist = Infinity

    const items = root.querySelectorAll<HTMLElement>('[data-project-id]')
    for (const item of items) {
      const rect = item.getBoundingClientRect()
      if (rect.bottom < rootRect.top || rect.top > rootRect.bottom) continue

      const mid = (rect.top + rect.bottom) / 2
      const dist = Math.abs(mid - targetY)
      if (dist < bestDist) {
        bestDist = dist
        bestId = item.dataset.projectId ?? null
      }
    }

    if (bestId) setActiveId(bestId)
  }, [])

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
  }, [projects, updateActiveFromScroll])

  // Wheel / trackpad anywhere on About drives the project list
  useEffect(() => {
    const list = scrollRef.current
    if (!list) return

    const onWheel = (event: WheelEvent) => {
      if (list.contains(event.target as Node)) return
      event.preventDefault()
      list.scrollTop += event.deltaY
    }

    window.addEventListener('wheel', onWheel, { passive: false })
    return () => window.removeEventListener('wheel', onWheel)
  }, [projects.length])

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-[#DEDEDE] text-black">
        {/* Background: stacked project images crossfade on hover / mobile scroll */}
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          {projects.map((project) => {
            const url = imageSrc(project.image, { width: 1600, quality: 70 })
            if (!url) return null
            return (
              <div
                key={project._id}
                className="absolute inset-0 transition-opacity duration-500 ease-in-out"
                style={{ opacity: activeId === project._id ? 1 : 0 }}
              >
                <Image
                  src={url}
                  alt=""
                  fill
                  className="scale-110 object-cover blur-2xl brightness-110"
                  sizes="100vw"
                />
              </div>
            )
          })}
          <div
            className="absolute inset-0 bg-white/35 transition-opacity duration-500 ease-in-out md:bg-white/25"
            style={{ opacity: activeId ? 1 : 0 }}
          />
        </div>

        <div className="relative flex h-full w-full flex-col px-5 py-5 md:px-7 md:py-8">
          <div className="relative flex min-h-0 flex-1 flex-col md:flex-row md:items-stretch md:justify-between md:gap-10">
            {/* Desktop left column */}
            <div className="relative hidden min-h-0 shrink-0 flex-col md:flex md:h-full md:w-[48%] md:max-w-[42rem] 4xl:max-w-[72rem] 4xl:top-15 4xl:left-10">
              {/* Spacer matching logo size so intro stays below the overlaid logo */}
              <div className="h-4 4xl:h-10" aria-hidden />
              {tagline ? (
                <p className="mt-4 max-w-[50rem] whitespace-pre-line text-base leading-[1.3] tracking-wide text-white mix-blend-difference 4xl:max-w-[95rem] 4xl:text-4xl 4xl:leading-13">
                  {tagline}
                </p>
              ) : null}

              <div className="mt-auto flex flex-col gap-0 pt-10 text-sm tracking-wide text-white mix-blend-difference 4xl:pb-12 4xl:pl-5 4xl:text-4xl">
                {CONTACT_LINKS.map((link) => (
                  <a key={link.label} href={link.href} className="hover:opacity-60">
                    {link.label}
                  </a>
                ))}
              </div>
            </div>

            <div
              ref={scrollRef}
              className="about-projects-scroll relative min-h-0 flex-1 overflow-y-auto overscroll-contain md:ml-auto md:mr-10 md:h-full md:w-[38%] md:max-w-[34rem] md:shrink-0 md:pr-4 4xl:max-w-[50rem]"
            >
              {tagline ? (
                <p className="max-w-md pt-10 text-sm leading-5 tracking-wide text-white mix-blend-difference md:hidden">
                  {tagline}
                </p>
              ) : null}

              <ul className="mt-8 flex flex-col gap-3 pb-24 text-white mix-blend-difference md:mt-0 md:gap-4 md:pb-4">
                {projects.map((project, index) => {
                  const title = project.title || 'Untitled'
                  const projectNumber =
                    project.number?.trim() || String(index + 1).padStart(3, '0')

                  return (
                    <li key={project._id} data-project-id={project._id}>
                      <button
                        type="button"
                        className="w-full cursor-default text-left"
                        onMouseEnter={() => {
                          if (isDesktopViewport()) setActiveId(project._id)
                        }}
                        onMouseLeave={() => {
                          if (isDesktopViewport()) setActiveId(null)
                        }}
                        onFocus={() => {
                          if (isDesktopViewport()) setActiveId(project._id)
                        }}
                        onBlur={() => {
                          if (isDesktopViewport()) setActiveId(null)
                        }}
                      >
                        <div className="text-sm font-medium tracking-wide md:text-sm 4xl:text-4xl">
                          {projectNumber}:
                        </div>
                        <div className="mt-0 text-sm font-medium tracking-wide md:text-sm 4xl:text-4xl">
                          {title}
                        </div>
                        {project.description ? (
                          <p className="mt-0 w-[16rem] whitespace-pre-line text-sm leading-4 tracking-wide md:w-[25rem] md:text-sm md:leading-4 4xl:w-[36rem] 4xl:text-4xl 4xl:leading-9">
                            {project.description}
                          </p>
                        ) : null}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>

          {/* Mobile contacts */}
          <div className="absolute bottom-5 left-5 z-10 flex flex-col gap-1 text-[11px] tracking-wide text-white mix-blend-difference md:hidden">
            {CONTACT_LINKS.map((link) => (
              <a key={link.label} href={link.href} className="hover:opacity-60">
                {link.label}
              </a>
            ))}
          </div>
        </div>

        <button
          type="button"
          aria-label="Back to home"
          onClick={leaveAbout}
          className="absolute left-5 top-5 z-50 mix-blend-difference hover:opacity-60 md:left-7 md:top-8"
        >
          <OficinaSateliteLogo className="pointer-events-none" />
        </button>

        <button
          type="button"
          aria-label="Close"
          onClick={leaveAbout}
          className="absolute right-5 top-5 z-50 shrink-0 text-white mix-blend-difference hover:opacity-60 md:right-7 md:top-8"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
            className="h-5 w-5 md:h-6 md:w-6 4xl:h-10 4xl:w-10"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
    </div>
  )
}
