import Link from 'next/link'
import { slugifyName } from '@/lib/movie-utils'
import { personName } from '@/lib/people-ar'
import SectionLabel from './SectionLabel'

interface Props {
  cast: string[]
  locale: string
  /** Slugs of actors that have a page (2+ films); others are shown without a link */
  actorSlugs: Set<string>
  labels: { cast: string; castRole: string }
}

export default function MovieCast({ cast, locale, actorSlugs, labels }: Props) {
  const names = cast.filter(Boolean)
  if (names.length === 0) return null
  return (
    <>
      <SectionLabel>{labels.cast}</SectionLabel>
      {/* Set like the billing at the foot of a poster */}
      <ul className="mb-14 flex flex-wrap gap-x-6 gap-y-1">
        {names.map((name) => {
          const slug = slugifyName(name)
          return (
            <li key={name} className="font-display text-3xl md:text-4xl">
              {slug && actorSlugs.has(slug)
                ? <Link href={`/${locale}/actor/${slug}`} className="block py-1.5 text-marquee underline-offset-8 hover:underline">{personName(name, locale)}</Link>
                : <span className="block py-1.5 text-gray-400">{personName(name, locale)}</span>}
            </li>
          )
        })}
      </ul>
    </>
  )
}
