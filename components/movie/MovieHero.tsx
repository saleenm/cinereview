import Image from 'next/image'
import Link from 'next/link'
import { ViewTransition } from 'react'
import { Play } from 'lucide-react'
import type { Movie } from '@/lib/types'
import { slugifyName } from '@/lib/movie-utils'
import { AFFILIATE_LINKS, AFFILIATE_REL } from '@/lib/affiliate-links'
import WatchlistButton from '@/components/WatchlistButton'

export interface MovieHeroLabels {
  eyebrow: string
  directedBy: string
  minutes: string
  released: string
  outOf: string
  editorsRating: string
  watchNow: string
  addToList: string
  inMyList: string
  watchTrailer: string
}

interface Props {
  movie: Movie
  locale: string
  title: string
  director: string
  genres: { key: string; name: string }[]
  labels: MovieHeroLabels
}

function formatDate(date: string, locale: string): string | null {
  const d = new Date(date)
  if (Number.isNaN(d.getTime())) return null
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : locale, { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(d)
}

export default function MovieHero({ movie, locale, title, director, genres, labels }: Props) {
  const released = movie.release_date ? formatDate(movie.release_date, locale) : null
  const still = movie.backdrop_url || movie.poster_url
  const dirSlug = slugifyName(movie.director || '')
  return (
    <section className="relative isolate">
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[24rem] overflow-hidden bg-velvet-deep md:h-[36rem]">
        {still && <Image src={still} alt="" fill priority sizes="100vw" className="depth-still object-cover object-[center_20%]" />}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(19_13_14/.35),rgb(19_13_14/.25)_35%,#130D0E)]" />
      </div>
      <div className="mx-auto grid max-w-7xl gap-x-10 gap-y-5 px-4 pt-40 md:grid-cols-[17rem_1fr] md:items-end md:pt-60">
        <div className="flex items-end gap-4 md:block">
          <ViewTransition name={`poster-${movie.slug}`} share="poster-move" default="none">
            <div className="poster w-36 shrink-0 shadow-[0_24px_50px_-16px_rgb(0_0_0/.9)] md:w-full">
              {movie.poster_url && <Image src={movie.poster_url} alt={title} fill priority sizes="(max-width: 768px) 144px, 272px" className="object-cover" />}
            </div>
          </ViewTransition>
          <Score movie={movie} labels={labels} className="md:hidden" />
        </div>
        <div className="min-w-0">
          <h1 className="font-display text-[clamp(2.9rem,11vw,6.2rem)] text-white">{title}</h1>
          <p className="mt-1 text-lg text-gray-400"><bdi>{title !== movie.title ? `${movie.title}, ${movie.year}` : movie.year}</bdi></p>
          <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
            <span>{labels.directedBy} {dirSlug ? <Link href={`/${locale}/director/${dirSlug}`} className="font-bold underline decoration-gray-700 underline-offset-4 hover:text-marquee hover:decoration-marquee">{director}</Link> : <b>{director}</b>}</span>
            <span>{movie.duration} {labels.minutes}</span>
            {released && <span>{released}</span>}
            {genres.map((g) => <Link key={g.key} href={`/${locale}/genre/${g.key}`} className="font-semibold text-marquee underline-offset-4 hover:underline">{g.name}</Link>)}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a href={AFFILIATE_LINKS.primeVideoSearch(movie.title, movie.year)} target="_blank" rel={AFFILIATE_REL} className="btn-yellow w-full sm:w-auto">{labels.watchNow}</a>
            <WatchlistButton slug={movie.slug} title={movie.title} variant="cine" addLabel={labels.addToList} savedLabel={labels.inMyList} />
            {movie.trailer_url && <a href={movie.trailer_url} target="_blank" rel="noopener noreferrer" className="btn-ghost flex-1 sm:flex-none"><Play size={18} aria-hidden />{labels.watchTrailer}</a>}
            <Score movie={movie} labels={labels} className="ms-auto hidden md:flex" />
          </div>
        </div>
      </div>
    </section>
  )
}

function Score({ movie, labels, className }: { movie: Movie; labels: MovieHeroLabels; className: string }) {
  return (
    <div className={`flex items-end gap-3 ${className}`}>
      <span className="font-display text-7xl leading-[.8] text-marquee">{movie.rating_overall.toFixed(1)}</span>
      <span className="max-w-44 text-sm leading-snug text-gray-300">{labels.outOf}<br />{labels.editorsRating}</span>
    </div>
  )
}
