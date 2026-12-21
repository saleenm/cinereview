import Image from 'next/image'
import Link from 'next/link'
import type { Movie } from '@/lib/types'
import { countryName, languageName } from '@/lib/movie-utils'
import { AFFILIATE_LINKS, AFFILIATE_REL } from '@/lib/affiliate-links'

export interface MovieSidebarLabels {
  quickFacts: string
  year: string
  director: string
  duration: string
  minutes: string
  language: string
  country: string
  budget: string
  boxOffice: string
  million: string
  affiliateIntro: string
  watchOnPrime: string
  buyDisc: string
  affiliateDisclosure: string
  geoBlocked: string
  tryVpn: string
  externalRatings: string
  awards: string
  related: string
}

interface Props {
  movie: Movie
  locale: string
  director: string
  related: Movie[]
  labels: MovieSidebarLabels
  children?: React.ReactNode
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-10">
      <h2 className="mb-2 font-display text-2xl">{title}</h2>
      {children}
    </div>
  )
}

function Fact({ k, v, num }: { k: string; v: string; num?: boolean }) {
  return (
    <div className="flex justify-between gap-3 border-t border-cine-rule py-3 first-of-type:border-t-0">
      <dt className="text-cine-ink-dim">{k}</dt>
      <dd className={`text-end font-semibold text-cine-ink ${num ? 'tabular-nums' : ''}`}>{v}</dd>
    </div>
  )
}

export default function MovieSidebar({ movie, locale, director, related, labels, children }: Props) {
  const isAr = locale === 'ar'
  return (
    <aside>
      <Card title={labels.quickFacts}>
        <dl>
          <Fact k={labels.year} v={String(movie.year)} num />
          <Fact k={labels.director} v={director} />
          <Fact k={labels.duration} v={`${movie.duration} ${labels.minutes}`} />
          <Fact k={labels.language} v={languageName(movie.language, locale)} />
          <Fact k={labels.country} v={countryName(movie.country, locale)} />
          {movie.budget_million ? <Fact k={labels.budget} v={`$${movie.budget_million}M`} num /> : null}
          {movie.box_office_million ? <Fact k={labels.boxOffice} v={`$${movie.box_office_million}M`} num /> : null}
        </dl>
      </Card>

      {/* Affiliate: links are generated from the movie title, so every new movie gets them automatically */}
      <div className="mb-10 rounded-2xl bg-cine-panel p-5">
        <p className="mb-[18px] text-sm leading-[1.6] text-cine-ink-dim">{labels.affiliateIntro}</p>
        <a
          href={AFFILIATE_LINKS.primeVideoSearch(movie.title, movie.year)}
          target="_blank"
          rel={AFFILIATE_REL}
          className="btn-yellow w-full"
        >
          {labels.watchOnPrime}
        </a>
        <a
          href={AFFILIATE_LINKS.discSearch(movie.title, movie.year)}
          target="_blank"
          rel={AFFILIATE_REL}
          className="btn-ghost mt-3 w-full"
        >
          {labels.buyDisc}
        </a>
        <p className="mt-3.5 text-xs text-cine-ink-faint">{labels.affiliateDisclosure}</p>
      </div>

      <div className="mb-10 flex items-center justify-between gap-3">
        <span className="text-cine-ink-dim">{labels.geoBlocked}</span>
        <a href={AFFILIATE_LINKS.nordvpn} target="_blank" rel={AFFILIATE_REL} className="font-bold text-cine-gold-bright hover:underline">
          {labels.tryVpn}
        </a>
      </div>

      <Card title={labels.externalRatings}>
        <dl>
          <Fact k={movie.audience_score ? 'TMDB' : 'IMDb'} v={`${movie.imdb_rating}/10`} num />
          {movie.rotten_tomatoes != null && <Fact k="Rotten Tomatoes" v={`${movie.rotten_tomatoes}%`} num />}
          {movie.metacritic ? <Fact k="Metacritic" v={String(movie.metacritic)} num /> : null}
        </dl>
      </Card>

      {isAr && movie.awards && (
        <Card title={labels.awards}>
          <p className="text-sm leading-[1.7] text-cine-ink-dim">{movie.awards}</p>
        </Card>
      )}

      {related.length > 0 && (
        <Card title={labels.related}>
          {related.map((m) => (
            <Link
              key={m.slug}
              href={`/${locale}/movies/${m.slug}`}
              className="group flex items-center gap-3.5 border-t border-cine-rule py-3 first-of-type:border-t-0 first-of-type:pt-0"
            >
              <div className="relative aspect-[2/3] w-14 flex-shrink-0 overflow-hidden rounded bg-cine-panel-2">
                {m.poster_url && <Image src={m.poster_url} alt="" fill sizes="52px" className="object-cover" />}
              </div>
              <div>
                <div className="text-sm font-semibold leading-[1.4] text-cine-ink group-hover:text-cine-gold-bright">
                  {isAr ? m.title_ar : m.title}
                </div>
                <div className="text-sm text-cine-ink-faint">
                  {m.year} · {m.rating_overall}
                </div>
              </div>
            </Link>
          ))}
        </Card>
      )}

      {children}
    </aside>
  )
}
