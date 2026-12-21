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

function initials(name: string): string {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()
}

export default function MovieCast({ cast, locale, actorSlugs, labels }: Props) {
  const names = cast.filter(Boolean)
  if (names.length === 0) return null
  return (
    <>
      <SectionLabel>{labels.cast}</SectionLabel>
      <div className="mb-[60px] flex gap-[18px] overflow-x-auto pb-2.5">
        {names.map((name, i) => {
          const slug = slugifyName(name)
          const body = (
            <>
              <div className="relative mb-2.5 flex h-[150px] w-[120px] items-center justify-center overflow-hidden rounded-[2px] border border-cine-rule bg-[linear-gradient(160deg,#1c1611,#14100c)] transition-colors group-hover:border-cine-gold after:absolute after:inset-0 after:bg-[linear-gradient(180deg,transparent_60%,rgba(0,0,0,0.5))] after:content-['']">
                <span aria-hidden className="font-display text-3xl text-cine-ink-faint">{initials(name)}</span>
              </div>
              <div className="text-[13px] font-semibold text-cine-ink group-hover:text-cine-gold-bright">{personName(name, locale)}</div>
              {i < 2 && <div className="mt-0.5 text-[11.5px] text-cine-ink-faint">{labels.castRole}</div>}
            </>
          )
          return slug && actorSlugs.has(slug) ? (
            <Link key={name} href={`/${locale}/actor/${slug}`} className="group flex-[0_0_120px] text-center">
              {body}
            </Link>
          ) : (
            <div key={name} className="flex-[0_0_120px] text-center">
              {body}
            </div>
          )
        })}
      </div>
    </>
  )
}
