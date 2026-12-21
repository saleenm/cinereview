import { pick } from '@/lib/pick'
import { notFound } from 'next/navigation'
import { Metadata } from 'next'
import Link from 'next/link'
import { COLLECTIONS, getCollectionBySlug, getCollectionMovies } from '@/lib/collections'
import { LOCALES } from '@/lib/types'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import PageHead from '@/components/PageHead'
import MovieCard from '@/components/MovieCard'
import AdUnit from '@/components/AdUnit'
import BreadcrumbJsonLd from '@/components/BreadcrumbJsonLd'
import { SITE_URL, localizedAlternates } from '@/lib/site'
import { setRequestLocale } from 'next-intl/server'

interface Props { params: Promise<{ locale: string; slug: string }> }

export async function generateStaticParams() {
  return LOCALES.flatMap((locale) =>
    COLLECTIONS.map((c) => ({ locale, slug: c.slug }))
  )
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const col = getCollectionBySlug(slug)
  if (!col) return {}
  const d = col.i18n[locale] || col.i18n.en
  const movies = (await getCollectionMovies(slug))
  return {
    title: d.title,
    description: d.description,
    alternates: localizedAlternates(locale, `/collection/${slug}`),
    openGraph: {
      title: d.title,
      description: d.description,
      type: 'website',
      images: movies[0] ? [{ url: movies[0].backdrop_url || movies[0].poster_url }] : [],
    },
  }
}

export default async function CollectionPage({ params }: Props) {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const col = getCollectionBySlug(slug)
  if (!col) notFound()

  const movies = (await getCollectionMovies(slug))
  const d = col.i18n[locale] || col.i18n.en
  const isRTL = locale === 'ar'
  const avg = movies.length
    ? (movies.reduce((s, m) => s + m.rating_overall, 0) / movies.length).toFixed(1)
    : '0'

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: d.title,
    description: d.description,
    numberOfItems: movies.length,
    itemListElement: movies.slice(0, 10).map((m, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'Movie',
        name: isRTL ? m.title_ar : m.title,
        url: `${SITE_URL}/${locale}/movies/${m.slug}`,
      },
    })),
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <BreadcrumbJsonLd crumbs={[
        { name: pick(locale, 'الرئيسية', 'Home', 'Inicio'), url: `${SITE_URL}/${locale}` },
        { name: d.title, url: `${SITE_URL}/${locale}/collection/${slug}` },
      ]} />
      <Header locale={locale} />
      <main id="main-content" className="flex-1">
        <PageHead title={d.title} sub={`${d.description}. ${movies.length} ${pick(locale, 'فيلم', 'films', 'películas')}`} />

        <div className="mx-auto max-w-7xl px-4">
          {/* Other collections */}
          <div className="flex flex-wrap gap-2 mb-8">
            {COLLECTIONS.filter(c => c.slug !== slug).map((c) => {
              const cd = c.i18n[locale] || c.i18n.en
              return (
                <Link key={c.slug} href={`/${locale}/collection/${c.slug}`}
                  className="chip">
                  {cd.title}
                </Link>
              )
            })}
          </div>

          <AdUnit slot="7890123456" format="horizontal" className="rounded-xl overflow-hidden mb-8" />

          {/* Films section header */}
          <div className="flex items-center gap-3 mb-6">
            <h2 className="font-display text-3xl">{pick(locale, 'الأفلام', 'Films', 'Películas')}</h2>
          </div>

          {movies.length === 0 ? (
            <div className="text-center py-24 text-gray-500">
                            <p className="text-gray-400">{pick(locale, 'لا توجد أفلام في هذه المجموعة بعد', 'No films in this collection yet', 'Aún no hay películas en esta colección')}</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {movies.slice(0, 60).map((movie, i) => (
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
