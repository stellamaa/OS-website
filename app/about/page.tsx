import { sanityClient } from '@/sanity/lib/client'
import { aboutProjectsQuery, aboutQuery } from '@/sanity/lib/queries'
import About, { type AboutData, type AboutProjectItem } from '@/components/about/About'

export default async function AboutPage() {
  const [about, projects] = await Promise.all([
    sanityClient.fetch<AboutData | null>(aboutQuery),
    sanityClient.fetch<AboutProjectItem[]>(aboutProjectsQuery),
  ])

  return <About about={about} projects={projects ?? []} />
}
