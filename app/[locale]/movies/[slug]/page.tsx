import { notFound } from 'next/navigation'
import { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { getMovieBySlug, getAllSlugs, getMovies, getMovieDescription, getAllActors } from '@/lib/movies'
import type { Movie } from '@/lib/types'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import ReviewSection from '@/components/ReviewSection'
import ShareButton from '@/components/ShareButton'
import AdUnit from '@/components/AdUnit'
import BreadcrumbJsonLd from '@/components/BreadcrumbJsonLd'
import MovieHero from '@/components/movie/MovieHero'
import MovieReview from '@/components/movie/MovieReview'
import MovieProsCons from '@/components/movie/MovieProsCons'
import MovieCast from '@/components/movie/MovieCast'
import MovieSidebar from '@/components/movie/MovieSidebar'
import { SITE_URL } from '@/lib/site'

interface Props { params: Promise<{ locale: string; slug: string }> }

// Pre-render ar + en only to limit build size (2,375 movies × 8 locales = 19,000 pages).
// Other locales are served on-demand with ISR (revalidate = 86400).
export const revalidate = 86400

export async function generateStaticParams() {
  const slugs = (await getAllSlugs())
  return ['ar', 'en'].flatMap((locale) => slugs.map((slug) => ({ locale, slug })))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const movie = (await getMovieBySlug(slug))
  if (!movie) return {}
  const BASE = SITE_URL
  const title = `${locale === 'ar' ? movie.title_ar : movie.title} (${movie.year})`
  const desc = getMovieDescription(movie, locale).slice(0, 160)
  return {
    title,
    description: desc,
    alternates: {
      canonical: `${BASE}/${locale}/movies/${slug}`,
      languages: {
        ...Object.fromEntries(
          ['ar', 'en', 'fr', 'es', 'tr', 'de', 'ja', 'pt'].map((l) => [l, `${BASE}/${l}/movies/${slug}`])
        ),
        'x-default': `${BASE}/ar/movies/${slug}`,
      },
    },
    keywords: [
      movie.title, movie.title_ar, movie.director,
      ...movie.genres,
      `${movie.title} review`, `${movie.title} rating`,
      `${movie.title} ${movie.year}`,
      locale === 'ar' ? `مراجعة ${movie.title_ar}` : `${movie.title} film review`,
    ].filter(Boolean).join(', '),
    openGraph: {
      title,
      description: desc,
      type: 'article',
      images: [{ url: movie.poster_url, width: 500, height: 750, alt: title }],
      siteName: 'CineReview',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: desc,
      images: [movie.backdrop_url || movie.poster_url],
    },
  }
}

function MovieJsonLd({ movie, locale }: { movie: Awaited<ReturnType<typeof getMovieBySlug>>; locale: string }) {
  if (!movie) return null
  const title = locale === 'ar' ? movie.title_ar : movie.title
  const description = getMovieDescription(movie, locale).slice(0, 300)
  const isAr = locale === 'ar'

  const movieSchema = {
    '@context': 'https://schema.org',
    '@type': 'Movie',
    name: title,
    alternateName: movie.title,
    description,
    dateCreated: String(movie.year),
    director: { '@type': 'Person', name: movie.director },
    actor: movie.cast.map((name) => ({ '@type': 'Person', name })),
    image: movie.poster_url,
    genre: movie.genres,
    duration: `PT${movie.duration}M`,
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: movie.rating_overall,
      bestRating: 10,
      worstRating: 0,
      ratingCount: movie.reviews_count || 1,
    },
    ...(movie.trailer_url ? { trailer: { '@type': 'VideoObject', name: `${title} Trailer`, embedUrl: movie.trailer_url } } : {}),
  }

  // FAQ schema — boosts Google rich snippets
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: isAr ? `ما تقييم فيلم ${title}؟` : `What is the rating of ${title}?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: isAr
            ? `حصل فيلم ${title} على تقييم ${movie.rating_overall}/10 على سينيريفيو، وتقييم ${movie.imdb_rating}/10 على IMDb.`
            : `${title} has a rating of ${movie.rating_overall}/10 on CineReview and ${movie.imdb_rating}/10 on IMDb.`,
        },
      },
      {
        '@type': 'Question',
        name: isAr ? `من أخرج فيلم ${title}؟` : `Who directed ${title}?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: isAr
            ? `أخرج الفيلم ${isAr ? movie.director_ar : movie.director} عام ${movie.year}.`
            : `${title} was directed by ${movie.director} in ${movie.year}.`,
        },
      },
      {
        '@type': 'Question',
        name: isAr ? `ما مدة فيلم ${title}؟` : `How long is ${title}?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: isAr
            ? `مدة الفيلم ${movie.duration} دقيقة.`
            : `${title} runs for ${movie.duration} minutes.`,
        },
      },
    ],
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(movieSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
    </>
  )
}

function buildVerdict(movie: Movie, title: string, pros: string[], tpl: Record<string, string>): string {
  const r = movie.rating_overall
  const key = r >= 8.5 ? 'high' : r >= 7.5 ? 'good' : r >= 6 ? 'mid' : 'low'
  const lead = tpl[key].replace('{title}', title)
  const top = pros.slice(0, 2)
  return top.length ? `${lead} ${tpl.best.replace('{pros}', top.join(locale_sep(tpl)))}` : lead
}

function locale_sep(tpl: Record<string, string>): string {
  // Arabic templates use the Arabic comma
  return /[\u0600-\u06FF]/.test(tpl.best) ? '، ' : /[\u3040-\u30ff\u4e00-\u9faf]/.test(tpl.best) ? '、' : ', '
}

export default async function MoviePage({ params }: Props) {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const movie = (await getMovieBySlug(slug))
  if (!movie) notFound()

  const t = await getTranslations('movie')
  const tg = await getTranslations('genres')
  const isRTL = locale === 'ar'

  const description = getMovieDescription(movie, locale)
  const title = isRTL ? movie.title_ar : movie.title
  const director = isRTL ? movie.director_ar : movie.director
  const pros = (isRTL ? movie.pros_ar : movie.pros_en) || []
  const cons = (isRTL ? movie.cons_ar : movie.cons_en) || []

  const related = (await getMovies())
    .filter((m) => m.slug !== movie.slug && m.genres.some((g) => movie.genres.includes(g)))
    .sort((a, b) => {
      // Prioritize: same director > same era (±10y) > higher rating
      const sameDir = (a.director === movie.director ? 2 : 0) - (b.director === movie.director ? 2 : 0)
      const eraA = Math.abs(a.year - movie.year) <= 10 ? 1 : 0
      const eraB = Math.abs(b.year - movie.year) <= 10 ? 1 : 0
      return sameDir || (eraB - eraA) || (b.rating_overall - a.rating_overall)
    })
    .slice(0, 6)

  const ratingBreakdown = [
    { label: t('story'), value: movie.rating_story },
    { label: t('acting'), value: movie.rating_acting },
    { label: t('direction'), value: movie.rating_direction },
    { label: t('cinematography'), value: movie.rating_cinematography },
    { label: t('music'), value: movie.rating_music },
  ]

  const genres = movie.genres.map((g) => ({ key: g, name: tg(g) }))
  const actorSlugs = new Set((await getAllActors()).map((a) => a.slug))
  const verdict = buildVerdict(movie, title, pros, t.raw('verdictTemplates') as Record<string, string>)
  const BASE = SITE_URL

  return (
    <>
      <MovieJsonLd movie={movie} locale={locale} />
      <BreadcrumbJsonLd crumbs={[
        { name: t('breadcrumbHome'), url: `${BASE}/${locale}` },
        { name: t('breadcrumbMovies'), url: `${BASE}/${locale}/movies` },
        { name: title, url: `${BASE}/${locale}/movies/${movie.slug}` },
      ]} />
      <Header locale={locale} />
      <div className="relative bg-cine-void text-cine-ink antialiased">
        {/* Subtle film grain over the whole page */}
        <div aria-hidden className="pointer-events-none fixed inset-0 z-[500] bg-[radial-gradient(rgba(255,255,255,0.025)_1px,transparent_1px)] bg-[length:3px_3px] opacity-50" />

        <main id="main-content">
          <MovieHero
            movie={movie}
            locale={locale}
            title={title}
            director={director}
            genres={genres}
            labels={{
              eyebrow: t('reviewEyebrow'),
              directedBy: t('directedBy'),
              minutes: t('minutes'),
              released: t('released'),
              outOf: t('outOf'),
              editorsRating: t('editorsRating'),
              watchNow: t('watchNowPrime'),
              addToList: t('addToList'),
              inMyList: t('inMyList'),
              watchTrailer: t('watchTrailer'),
            }}
          />

          <div className="mx-auto grid max-w-[1180px] grid-cols-1 gap-[72px] px-8 pb-[120px] pt-[90px] min-[881px]:grid-cols-[1fr_340px]">
            <div className="min-w-0">
              <MovieReview
                title={title}
                description={description}
                verdict={verdict}
                ratings={ratingBreakdown}
                labels={{ fullReview: t('fullReview'), verdict: t('verdict'), ratingBreakdown: t('ratingBreakdown') }}
              />
              <MovieProsCons
                pros={pros}
                cons={cons}
                labels={{ prosAndCons: t('prosAndCons'), strengths: t('strengths'), weaknesses: t('weaknesses') }}
              />
              <MovieCast cast={movie.cast} locale={locale} actorSlugs={actorSlugs} labels={{ cast: t('cast'), castRole: t('castRole') }} />

              <AdUnit slot="1234567890" format="horizontal" className="mb-14 overflow-hidden" />

              {/* Visitor Reviews */}
              <ReviewSection movieSlug={movie.slug} movieTitle={title} locale={locale} />
            </div>

            <MovieSidebar
              movie={movie}
              locale={locale}
              director={director}
              related={related}
              labels={{
                quickFacts: t('quickFacts'),
                year: t('year'),
                director: t('director'),
                duration: t('duration'),
                minutes: t('minutes'),
                language: t('language'),
                country: t('country'),
                budget: t('budget'),
                boxOffice: t('boxOffice'),
                million: t('million'),
                affiliateIntro: t('affiliateIntro'),
                watchOnPrime: t('watchOnPrime'),
                buyDisc: t('buyDisc'),
                affiliateDisclosure: t('affiliateDisclosure'),
                geoBlocked: t('geoBlocked'),
                tryVpn: t('tryVpn'),
                externalRatings: t('externalRatings'),
                awards: t('awards'),
                related: t('related'),
              }}
            >
              <div className="mb-6">
                <ShareButton title={title} />
              </div>
              <AdUnit slot="3456789012" format="rectangle" className="overflow-hidden" />
            </MovieSidebar>
          </div>
        </main>
      </div>
      <Footer locale={locale} />
    </>
  )
}
