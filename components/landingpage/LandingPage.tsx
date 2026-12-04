'use client'

import Image from 'next/image'
import { useEffect, useMemo, useState } from 'react'

import AutoPlayVideo from '@/components/AutoPlayVideo'
import { useSiteTransition } from '@/components/SiteTransition'
import osLogo from '@/public/assets/os-logo.png'
import { imageSrc, type SanityImageField } from '@/sanity/lib/image'

export type LandingMediaItem = {
  _key: string
  mediaType?: 'image' | 'video' | null
  image?: SanityImageField | null
  videoUrl?: string | null
  poster?: SanityImageField | null
}

export type LandingPageData = {
  enterText?: string | null
  media?: LandingMediaItem[] | null
  /** @deprecated Prefer media[] */
  heroImage?: SanityImageField | null
}

function mediaIsValid(item: LandingMediaItem) {
  if (item.mediaType === 'video') return Boolean(item.videoUrl)
  return Boolean(item.image?.asset || item.image?.url)
}

export default function LandingPage({ landing }: { landing: LandingPageData | null }) {
  const { softNavigate } = useSiteTransition()
  const enterText = landing?.enterText?.trim() || 'click anywhere to enter site'

  const pool = useMemo(() => {
    const fromArray = (landing?.media ?? []).filter(mediaIsValid)
    if (fromArray.length > 0) return fromArray

    // Fallback for existing single heroImage until migrated in Studio
    if (landing?.heroImage?.asset || landing?.heroImage?.url) {
      return [
        {
          _key: 'legacy-hero',
          mediaType: 'image' as const,
          image: landing.heroImage,
          videoUrl: null,
          poster: null,
        },
      ]
    }
    return []
  }, [landing])

  // Pick on the client after mount so each refresh is random (avoids SSR mismatch)
  const [chosen, setChosen] = useState<LandingMediaItem | null>(null)
  useEffect(() => {
    if (pool.length === 0) {
      setChosen(null)
      return
    }
    setChosen(pool[Math.floor(Math.random() * pool.length)] ?? null)
  }, [pool])

  const enter = () => softNavigate('/home')

  const isVideo = chosen?.mediaType === 'video' && chosen.videoUrl
  const imageUrl = !isVideo
    ? imageSrc(chosen?.image, { width: 2560, quality: 85 })
    : null
  const posterUrl = isVideo
    ? imageSrc(chosen?.poster, { width: 1600, quality: 70 }) || undefined
    : undefined

  return (
    <div
      className="relative h-[100dvh] w-full overflow-hidden bg-black"
      onClick={enter}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') enter()
      }}
      aria-label={enterText}
    >
      {isVideo && chosen?.videoUrl ? (
        <AutoPlayVideo
          className="absolute inset-0 h-full w-full object-cover"
          src={chosen.videoUrl}
          poster={posterUrl}
          playKey={chosen._key}
          preload="auto"
          loop
          aria-label={enterText}
        />
      ) : imageUrl ? (
        <Image
          src={imageUrl}
          alt={chosen?.image?.alt || 'Landing'}
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
      ) : null}

      <div className="pointer-events-none absolute inset-x-0 top-5 z-10 flex justify-center mix-blend-difference md:top-8 4xl:top-10 ">
        <Image
          src={osLogo}
          alt="OS"
          priority
          className="h-5 w-auto md:h-[1.35rem] 4xl:h-10"
        />
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-[5%] z-10 flex justify-center px-6">
        <p className="text-center text-[11px] tracking-wide text-white md:text-xs 4xl:text-2xl">
          {enterText}
        </p>
      </div>
    </div>
  )
}
