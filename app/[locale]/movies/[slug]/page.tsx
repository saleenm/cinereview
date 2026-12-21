import { LOCALES } from '@/lib/types'
import { pick } from '@/lib/pick'
import { notFound } from 'next/navigation'
import { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { getMovieBySlug, getAllSlugs, getMovies, getMovieDescription, getAllActors } from '@/lib/movies'
import type { Movie } from '@/lib/types'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import ReviewSection from '@/components/ReviewSection'
import StarRating from '@/components/StarRating'
import ShareButton from '@/components/ShareButton'
import AdUnit from '@/components/AdUnit'
import BreadcrumbJsonLd from '@/components/BreadcrumbJsonLd'
import MovieHero from '@/components/movie/MovieHero'
import MovieReview from '@/components/movie/MovieReview'
import MovieProsCons from '@/components/movie/MovieProsCons'
import MovieFaq, { type Faq } from '@/components/movie/MovieFaq'
import MovieCast from '@/components/movie/MovieCast'
import MovieSidebar from '@/components/movie/MovieSidebar'
import { hasLocalText } from '@/lib/movie-utils'
import { personName } from '@/lib/people-ar'
import { SITE_URL } from '@/lib/site'

interface Props { params: Promise<{ locale: string; slug: string }> }


export async function generateStaticParams() {
  const slugs = (await getAllSlugs())
  return LOCALES.flatMap((locale) => slugs.map((slug) => ({ locale, slug })))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const movie = (await getMovieBySlug(slug))
  if (!movie) return {}
  const BASE = SITE_URL
  const name = `${locale === 'ar' ? movie.title_ar : movie.title} (${movie.year})`
  const title = pick(locale, `فيلم ${name}: القصة والأبطال والتقييم`, `${name}: Plot, Cast & Rating`, `${name}: sinopsis, reparto y nota`)
  const desc = getMovieDescription(movie, locale).slice(0, 160)
  return {
    title,
    description: desc,
    // Without a story in this language the page would only repeat the English one
    ...(hasLocalText(movie, locale) ? {} : { robots: { index: false, follow: true } }),
    alternates: {
      canonical: `${BASE}/${locale}/movies/${slug}`,
      languages: {
        ...Object.fromEntries(
          LOCALES.filter((l) => hasLocalText(movie, l)).map((l) => [l, `${BASE}/${l}/movies/${slug}`])
        ),
        'x-default': `${BASE}/ar/movies/${slug}`,
      },
    },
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

function MovieJsonLd({ movie, locale, faqs }: { movie: Movie; locale: string; faqs: Faq[] }) {
  const title = locale === 'ar' ? movie.title_ar : movie.title
  const description = getMovieDescription(movie, locale).slice(0, 300)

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
    ...(movie.audience_score ? {} : {
      review: {
        '@type': 'Review',
        author: { '@type': 'Organization', name: 'CineReview' },
        reviewRating: { '@type': 'Rating', ratingValue: movie.rating_overall, bestRating: 10, worstRating: 0 },
      },
    }),
    ...(movie.trailer_url ? { trailer: { '@type': 'VideoObject', name: `${title} Trailer`, embedUrl: movie.trailer_url.replace('watch?v=', 'embed/'), thumbnailUrl: movie.backdrop_url || movie.poster_url, uploadDate: movie.release_date, description } } : {}),
  }

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(movieSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
    </>
  )
}

function buildFaqs(movie: Movie, locale: string, title: string, director: string): Faq[] {
  const cast = movie.cast.filter(Boolean).slice(0, 4).map((n) => personName(n, locale)).join(locale === 'ar' ? '، ' : ', ')
  const score = `${movie.rating_overall}/10`
  const faqs = [
    {
      q: pick(locale, `من أبطال فيلم ${title}؟`, `Who stars in ${title}?`, `¿Quién actúa en ${title}?`),
      a: cast && pick(locale, `من أبطاله: ${cast}.`, `The cast includes ${cast}.`, `En el reparto están ${cast}.`),
    },
    {
      q: pick(locale, `من أخرج فيلم ${title}؟`, `Who directed ${title}?`, `¿Quién dirigió ${title}?`),
      a: pick(locale, `أخرجه ${director}، وصدر عام ${movie.year}.`, `${movie.director} directed it. It was released in ${movie.year}.`, `La dirigió ${movie.director} y se estrenó en ${movie.year}.`),
    },
    {
      q: pick(locale, `كم مدة فيلم ${title}؟`, `How long is ${title}?`, `¿Cuánto dura ${title}?`),
      a: pick(locale, `مدته ${movie.duration} دقيقة.`, `It runs for ${movie.duration} minutes.`, `Dura ${movie.duration} minutos.`),
    },
    {
      q: pick(locale, `ما تقييم فيلم ${title}؟`, `What is ${title} rated?`, `¿Qué nota tiene ${title}?`),
      a: movie.audience_score
        ? pick(locale, `تقييم الجمهور له في TMDB هو ${score}.`, `Its audience rating on TMDB is ${score}.`, `Su valoración del público en TMDB es ${score}.`)
        : pick(locale, `تقييم محررينا له ${score}، وتقييمه في IMDb هو ${movie.imdb_rating}/10.`, `Our editors gave it ${score}. Its IMDb score is ${movie.imdb_rating}/10.`, `Nuestra redacción le da ${score} y en IMDb tiene ${movie.imdb_rating}/10.`),
    },
  ]
  return faqs.filter((f) => f.a)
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
  // Strengths and weaknesses exist in Arabic and English only
  const pros = (isRTL ? movie.pros_ar : locale === 'en' ? movie.pros_en : []) || []
  const cons = (isRTL ? movie.cons_ar : locale === 'en' ? movie.cons_en : []) || []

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
  const verdict = movie.audience_score ? undefined : buildVerdict(movie, title, pros, t.raw('verdictTemplates') as Record<string, string>)
  const faqs = buildFaqs(movie, locale, title, director)
  const BASE = SITE_URL

  return (
    <>
      <MovieJsonLd movie={movie} locale={locale} faqs={faqs} />
      <BreadcrumbJsonLd crumbs={[
        { name: t('breadcrumbHome'), url: `${BASE}/${locale}` },
        { name: t('breadcrumbMovies'), url: `${BASE}/${locale}/movies` },
        { name: title, url: `${BASE}/${locale}/movies/${movie.slug}` },
      ]} />
      <Header locale={locale} />
      <div className="relative bg-cine-void text-cine-ink antialiased">

        <main id="main-content">
          <MovieHero
            movie={movie}
            locale={locale}
            title={title}
            director={director}
            genres={genres}
            labels={{
              eyebrow: movie.audience_score ? t('guideEyebrow') : t('reviewEyebrow'),
              directedBy: t('directedBy'),
              minutes: t('minutes'),
              released: t('released'),
              outOf: t('outOf'),
              editorsRating: movie.audience_score ? t('audienceRating') : t('editorsRating'),
              watchNow: t('watchNowPrime'),
              addToList: t('addToList'),
              inMyList: t('inMyList'),
              watchTrailer: t('watchTrailer'),
            }}
          />

          <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-10 px-4 pt-14 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="min-w-0">
              <MovieReview
                title={title}
                description={description}
                verdict={verdict}
                ratings={ratingBreakdown}
                labels={{ fullReview: t('plot'), verdict: t('verdict'), ratingBreakdown: t('ratingBreakdown') }}
              />
              <MovieProsCons
                pros={pros}
                cons={cons}
                labels={{ prosAndCons: t('prosAndCons'), strengths: t('strengths'), weaknesses: t('weaknesses') }}
              />
              <MovieCast cast={movie.cast} locale={locale} actorSlugs={actorSlugs} labels={{ cast: t('cast'), castRole: t('castRole') }} />

              <MovieFaq heading={t('faq')} items={faqs} />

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
              <h2 className="font-display text-2xl">{pick(locale, 'شاهدته؟ قيّمه', 'Seen it? Rate it', '¿La has visto? Puntúala')}</h2>
              <div className="mb-6"><StarRating movieSlug={movie.slug} /></div>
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
