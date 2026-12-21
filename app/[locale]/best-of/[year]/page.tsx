import { pick } from '@/lib/pick'
import { notFound } from 'next/navigation'
import { Metadata } from 'next'
import Link from 'next/link'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { getMoviesByYear, getAvailableYears } from '@/lib/movies'
import { LOCALES } from '@/lib/types'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import PageHead from '@/components/PageHead'
import MovieCard from '@/components/MovieCard'
import AdUnit from '@/components/AdUnit'
import BreadcrumbJsonLd from '@/components/BreadcrumbJsonLd'
import { SITE_URL, localizedAlternates } from '@/lib/site'

interface Props { params: Promise<{ locale: string; year: string }> }

export async function generateStaticParams() {
  const years = (await getAvailableYears())
  return LOCALES.flatMap((locale) => years.map((year) => ({ locale, year: String(year) })))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, year } = await params
  setRequestLocale(locale)
  const t = await getTranslations('bestOf')
  const title = `${t('title')} ${year}`
  const movies = (await getMoviesByYear(parseInt(year)))
  const topPoster = movies[0]?.backdrop_url || movies[0]?.poster_url
  return {
    title,
    description: `${title} — ${t('subtitle')}`,
    alternates: localizedAlternates(locale, `/best-of/${year}`),
    openGraph: {
      title,
      type: 'website',
      ...(topPoster ? { images: [{ url: topPoster }] } : {}),
    },
  }
}

function BestOfJsonLd({ year, movies, locale }: { year: string; movies: Awaited<ReturnType<typeof getMoviesByYear>>; locale: string }) {
  const isAr = locale === 'ar'
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `Best Films of ${year}`,
    numberOfItems: movies.length,
    itemListElement: movies.slice(0, 10).map((m, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'Movie',
        name: isAr ? m.title_ar : m.title,
        dateCreated: String(m.year),
        url: `${SITE_URL}/${locale}/movies/${m.slug}`,
      },
    })),
  }
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
}

export default async function BestOfYearPage({ params }: Props) {
  const { locale, year } = await params
  setRequestLocale(locale)
  const yearNum = parseInt(year)
  if (isNaN(yearNum)) notFound()

  const movies = (await getMoviesByYear(yearNum))
  if (movies.length === 0) notFound()
  const t = await getTranslations('bestOf')
  const tm = await getTranslations('movie')
  const tg = await getTranslations('genres')
  const isRTL = locale === 'ar'

  const allYears = (await getAvailableYears())
  const currentIndex = allYears.indexOf(yearNum)
  const prevYear = allYears[currentIndex + 1]
  const nextYear = allYears[currentIndex - 1]

  return (
    <>
      <BestOfJsonLd year={year} movies={movies} locale={locale} />
      <BreadcrumbJsonLd crumbs={[
        { name: pick(locale, 'الرئيسية', 'Home', 'Inicio'), url: `${SITE_URL}/${locale}` },
        { name: pick(locale, 'حسب السنة', 'By Year', 'Por año'), url: `${SITE_URL}/${locale}/best-of` },
        { name: year, url: `${SITE_URL}/${locale}/best-of/${year}` },
      ]} />
      <Header locale={locale} />
      <main id="main-content" className="flex-1">
        <PageHead crumb={{ href: `/${locale}/best-of`, label: t('backToYears') }} title={`${t('title')} ${year}`} sub={`${movies.length} ${pick(locale, 'فيلم', 'films', 'películas')}. ${t('subtitle')}`}>
          <div className="flex gap-2">
            {prevYear && <Link href={`/${locale}/best-of/${prevYear}`} className="btn-ghost">{prevYear}</Link>}
            {nextYear && <Link href={`/${locale}/best-of/${nextYear}`} className="btn-ghost">{nextYear}</Link>}
          </div>
        </PageHead>
        <div className="mx-auto max-w-7xl px-4">
        {/* Ad */}
        <AdUnit slot="5678901234" format="horizontal" className="rounded-xl overflow-hidden mb-8" />

        {movies.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            <p>{t('noFilms')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {movies.map((movie, i) => (
              <div key={movie.slug} className="relative">
                <MovieCard movie={movie} locale={locale} />
              </div>
            ))}
          </div>
        )}
        </div>
      </main>
      <Footer locale={locale} />
    </>
  )
}
