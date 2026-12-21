import Image from 'next/image'
import Link from 'next/link'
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
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-SA-u-ca-gregory' : locale, { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(d)
}

const Dot = () => <span aria-hidden className="h-1 w-1 rounded-full bg-cine-ink-faint" />

export default function MovieHero({ movie, locale, title, director, genres, labels }: Props) {
  const released = movie.release_date ? formatDate(movie.release_date, locale) : null

  return (
    <section className="relative grid min-h-[92vh] grid-cols-1">
      {/* Backdrop + cinematic gradient layers */}
      <div className="absolute inset-0 overflow-hidden">
        {(movie.backdrop_url || movie.poster_url) && (
          <Image
            src={movie.backdrop_url || movie.poster_url}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-[center_25%] brightness-[.75] contrast-[1.08] saturate-[.75]"
          />
        )}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,8,6,0.35)_0%,rgba(10,8,6,0.55)_45%,#0a0806_92%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,#0a0806_0%,rgba(10,8,6,0.2)_40%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_20%,rgba(201,162,75,0.10),transparent_55%)]" />
      </div>

      <div className="relative z-[2] mx-auto flex min-h-[92vh] w-full max-w-[1180px] flex-col justify-end px-8 pb-16 pt-12">
        <div className="mb-[22px] flex items-center gap-3.5">
          <span className="font-display text-[11px] uppercase tracking-[0.32em] text-cine-gold">{labels.eyebrow}</span>
          <span aria-hidden className="h-px max-w-[120px] flex-1 bg-[linear-gradient(90deg,#c9a24b,transparent)]" />
          <span className="font-display text-[11px] uppercase tracking-[0.32em] text-cine-gold">
            {genres.map((g) => g.name).join(' · ')}
          </span>
        </div>

        <div className="mb-[18px] flex flex-wrap items-end gap-7">
          <h1 className="text-[clamp(40px,6vw,76px)] font-black leading-[1.02] tracking-[-0.01em] text-cine-ink">
            {title}
            <span className="mt-2.5 block font-display text-[0.28em] font-normal uppercase tracking-[0.08em] text-cine-ink-faint">
              {title !== movie.title ? `${movie.title} — ${movie.year}` : movie.year}
            </span>
          </h1>
        </div>

        <div className="mb-[30px] flex flex-wrap items-center gap-[22px] text-[15px] text-cine-ink-dim">
          <span>
            {labels.directedBy}:{' '}
            {slugifyName(movie.director || '') ? (
              <Link href={`/${locale}/director/${slugifyName(movie.director)}`} className="transition-colors hover:text-cine-gold-bright">
                {director}
              </Link>
            ) : (
              director
            )}
          </span>
          <Dot />
          <span>
            {movie.duration} {labels.minutes}
          </span>
          {released && (
            <>
              <Dot />
              <span>
                {labels.released} · {released}
              </span>
            </>
          )}
          {genres.map((g) => (
            <Link
              key={g.key}
              href={`/${locale}/genre/${g.key}`}
              className="rounded-full border border-cine-rule px-3.5 py-[5px] text-[13px] text-cine-gold-bright transition-colors hover:border-cine-gold"
            >
              {g.name}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <div className="flex h-[74px] w-[74px] flex-col items-center justify-center rounded-full border-2 border-cine-gold bg-[radial-gradient(circle,rgba(201,162,75,0.08),transparent)]">
            <span className="font-display text-[22px] font-bold leading-none text-cine-gold-bright">{movie.rating_overall}</span>
            <span className="mt-0.5 text-[9px] text-cine-ink-faint">{labels.outOf}</span>
          </div>
          <span className="max-w-[220px] text-[13px] leading-normal text-cine-ink-dim">{labels.editorsRating}</span>
        </div>

        <div className="mt-[34px] flex flex-wrap gap-3.5">
          <a
            href={AFFILIATE_LINKS.primeVideoSearch(movie.title, movie.year)}
            target="_blank"
            rel={AFFILIATE_REL}
            className="flex items-center gap-2.5 rounded-[3px] bg-[linear-gradient(135deg,#e8c876,#c9a24b)] px-[30px] py-[15px] text-[15px] font-bold text-[#1a1206] transition-[transform,box-shadow] duration-[250ms] hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgba(201,162,75,0.25)]"
          >
            ▶ {labels.watchNow}
          </a>
          <WatchlistButton slug={movie.slug} title={movie.title} variant="cine" addLabel={labels.addToList} savedLabel={labels.inMyList} />
          {movie.trailer_url && (
            <a
              href={movie.trailer_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 rounded-[3px] border border-cine-rule bg-white/[0.02] px-[30px] py-[15px] text-[15px] font-bold text-cine-ink transition-colors hover:border-cine-gold hover:text-cine-gold-bright"
            >
              {labels.watchTrailer}
            </a>
          )}
        </div>
      </div>
    </section>
  )
}
