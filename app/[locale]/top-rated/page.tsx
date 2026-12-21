import { pick } from '@/lib/pick'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import Link from 'next/link'
import Image from 'next/image'
import { Metadata } from 'next'
import Header from '@/components/Header'
import { LOCALES } from '@/lib/types'
import Footer from '@/components/Footer'
import PageHead from '@/components/PageHead'
import ExternalScores from '@/components/ExternalScores'
import { getMovies } from '@/lib/movies'
import AdUnit from '@/components/AdUnit'
import VPNBanner from '@/components/VPNBanner'
import { SITE_URL } from '@/lib/site'

const BASE = SITE_URL
const LANGS = ['ar', 'en', 'es']

interface Props { params: Promise<{ locale: string }> }

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  setRequestLocale(locale)
  const isAr = locale === 'ar'
  const title = pick(locale, 'أفضل الأفلام تقييماً | سينيريفيو', 'Top Rated Movies | CineReview', 'Películas mejor valoradas | CineReview')
  const description = pick(locale, 'قائمة الأفلام الأعلى تقييماً في موقعنا، مرتبة من الأعلى إلى الأقل', 'The highest-rated films on our site, sorted by score', 'Las películas mejor valoradas de nuestra web, ordenadas por nota')
  return {
    title,
    description,
    alternates: {
      canonical: `${BASE}/${locale}/top-rated`,
      languages: {
        ...Object.fromEntries(LANGS.map((l) => [l, `${BASE}/${l}/top-rated`])),
        'x-default': `${BASE}/ar/top-rated`,
      },
    },
    openGraph: { title, description, url: `${BASE}/${locale}/top-rated`, siteName: 'CineReview' },
  }
}

export default async function TopRatedPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('topRated')
  const tm = await getTranslations('movie')
  const tg = await getTranslations('genres')
  const isRTL = locale === 'ar'

  const movies = (await getMovies({ sort: 'rating' }))

  const BASE = SITE_URL
  const topRatedSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: t('title'),
    url: `${BASE}/${locale}/top-rated`,
    numberOfItems: movies.length,
    itemListElement: movies.slice(0, 100).map((m, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: `${BASE}/${locale}/movies/${m.slug}`,
      name: m.title,
    })),
  }

  const top3 = movies.slice(0, 3)
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: pick(locale, 'ما هو أعلى فيلم تقييماً على سينيريفيو؟', 'What is the highest-rated movie on CineReview?', '¿Cuál es la película mejor valorada en CineReview?'),
        acceptedAnswer: {
          '@type': 'Answer',
          text: pick(locale, `أعلى فيلم تقييماً هو "${top3[0]?.title_ar || top3[0]?.title}" بتقييم ${top3[0]?.rating_overall}/10`, `The highest-rated movie is "${top3[0]?.title}" with a rating of ${top3[0]?.rating_overall}/10`, `La película mejor valorada es "${top3[0]?.title}" con una nota de ${top3[0]?.rating_overall}/10`),
        },
      },
      {
        '@type': 'Question',
        name: pick(locale, 'كم عدد الأفلام المصنّفة على سينيريفيو؟', 'How many movies are ranked on CineReview?', '¿Cuántas películas hay en la lista?'),
        acceptedAnswer: {
          '@type': 'Answer',
          text: pick(locale, `يضم سينيريفيو ${movies.length} فيلماً مرتباً حسب التقييم.`, `CineReview features ${movies.length} films sorted by score.`, `Hay ${movies.length} películas ordenadas por nota.`),
        },
      },
      {
        '@type': 'Question',
        name: pick(locale, 'كيف يتم تصنيف الأفلام على سينيريفيو؟', 'How are movies ranked on CineReview?', '¿Cómo se ordenan las películas?'),
        acceptedAnswer: {
          '@type': 'Answer',
          text: pick(locale, 'أغلب الدرجات هي تقييم الجمهور في TMDB، أما الأفلام التي راجعناها فتحمل تقييم المحرر.', 'Most scores are the TMDB audience rating. Films we reviewed ourselves use the rating of our editors.', 'La mayoría de las notas son la valoración del público en TMDB. Las películas que hemos reseñado llevan la nota de la redacción.'),
        },
      },
    ],
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(topRatedSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <Header locale={locale} />
      <main id="main-content" className="flex-1">
        <PageHead title={t('title')} sub={t('subtitle')} />

        <div className="mx-auto max-w-7xl px-4">
          <ol className="grid gap-x-12 lg:grid-cols-2">
            {movies.slice(0, 100).map((movie, i) => (
              <li key={movie.slug} className="border-t border-gray-800">
                <Link href={`/${locale}/movies/${movie.slug}`} className="group flex items-center gap-4 py-4">
                  <span className="w-12 shrink-0 text-center font-display text-4xl tabular-nums text-gray-500 group-hover:text-marquee">{i + 1}</span>
                  <span className="relative aspect-[2/3] w-16 shrink-0 overflow-hidden rounded bg-gray-800"><Image src={movie.poster_url} alt="" fill className="object-cover" sizes="64px" /></span>
                  <span className="min-w-0 flex-1">
                    <span role="heading" aria-level={2} className="block font-bold leading-snug group-hover:text-marquee">{isRTL ? movie.title_ar : movie.title}</span>
                    <span className="block text-sm text-gray-400">{movie.year} · {isRTL ? movie.director_ar : movie.director}</span>
                    <span className="block text-sm"><ExternalScores movie={movie} /></span>
                  </span>
                  <span className="font-display text-3xl tabular-nums text-marquee">{movie.rating_overall.toFixed(1)}</span>
                </Link>
              </li>
            ))}
          </ol>
          <div className="mt-10">
            <AdUnit slot="5678901234" format="horizontal" className="rounded-xl overflow-hidden" />
          </div>
          <div className="mt-8">
            <VPNBanner locale={locale} variant="compact" />
          </div>
        </div>
      </main>
      <Footer locale={locale} />
    </>
  )
}
