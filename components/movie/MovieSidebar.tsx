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
    <div className="mb-6 border border-cine-rule bg-cine-panel p-[26px]">
      <h2 className="mb-[18px] font-display text-xs uppercase tracking-[0.18em] text-cine-gold">{title}</h2>
      {children}
    </div>
  )
}

function Fact({ k, v, num }: { k: string; v: string; num?: boolean }) {
  return (
    <div className="flex justify-between gap-3 border-t border-cine-rule py-[11px] text-sm first-of-type:border-t-0">
      <dt className="text-cine-ink-faint">{k}</dt>
      <dd className={`text-end font-semibold text-cine-ink ${num ? 'font-display' : ''}`}>{v}</dd>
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
      <div className="mb-6 border border-cine-gold bg-[linear-gradient(160deg,#1c1611,#14100c)] px-6 py-7 text-center">
        <p className="mb-[18px] text-sm leading-[1.6] text-cine-ink-dim">{labels.affiliateIntro}</p>
        <a
          href={AFFILIATE_LINKS.primeVideoSearch(movie.title, movie.year)}
          target="_blank"
          rel={AFFILIATE_REL}
          className="flex w-full items-center justify-center gap-2.5 rounded-[3px] bg-[linear-gradient(135deg,#e8c876,#c9a24b)] px-[30px] py-[15px] text-[15px] font-bold text-[#1a1206] transition-[transform,box-shadow] duration-[250ms] hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgba(201,162,75,0.25)]"
        >
          {labels.watchOnPrime}
        </a>
        <a
          href={AFFILIATE_LINKS.discSearch(movie.title, movie.year)}
          target="_blank"
          rel={AFFILIATE_REL}
          className="mt-3 flex w-full items-center justify-center gap-2.5 rounded-[3px] border border-cine-rule bg-white/[0.02] px-[30px] py-[13px] text-sm font-bold text-cine-ink transition-colors hover:border-cine-gold hover:text-cine-gold-bright"
        >
          {labels.buyDisc}
        </a>
        <p className="mt-3.5 text-[11px] leading-[1.6] text-cine-ink-faint">{labels.affiliateDisclosure}</p>
      </div>

      <div className="mb-6 flex items-center justify-between gap-3 border border-cine-rule bg-cine-panel px-[26px] py-4 text-sm">
        <span className="text-cine-ink-dim">{labels.geoBlocked}</span>
        <a href={AFFILIATE_LINKS.nordvpn} target="_blank" rel={AFFILIATE_REL} className="font-bold text-cine-gold-bright hover:underline">
          {labels.tryVpn} →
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
              <div className="relative h-[70px] w-[52px] flex-shrink-0 overflow-hidden border border-cine-rule bg-cine-panel-2">
                {m.poster_url && <Image src={m.poster_url} alt="" fill sizes="52px" className="object-cover" />}
              </div>
              <div>
                <div className="text-sm font-semibold leading-[1.4] text-cine-ink group-hover:text-cine-gold-bright">
                  {isAr ? m.title_ar : m.title}
                </div>
                <div className="mt-[3px] font-display text-xs text-cine-ink-faint">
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
