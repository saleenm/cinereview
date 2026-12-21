import { pick } from '@/lib/pick'
import { notFound } from 'next/navigation'
import { Metadata } from 'next'
import Link from 'next/link'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { getMovies } from '@/lib/movies'
import { GENRE_KEYS, LOCALES, type Genre } from '@/lib/types'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import PageHead from '@/components/PageHead'
import GenreIcon from '@/components/GenreIcon'
import MovieCard from '@/components/MovieCard'
import BreadcrumbJsonLd from '@/components/BreadcrumbJsonLd'
import { SITE_URL, localizedAlternates } from '@/lib/site'

interface Props { params: Promise<{ locale: string; genre: string }> }

export async function generateStaticParams() {
  return LOCALES.flatMap((locale) =>
    GENRE_KEYS.map((genre) => ({ locale, genre }))
  )
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, genre } = await params
  setRequestLocale(locale)
  const tg = await getTranslations('genres')
  const tt = await getTranslations('genreTop')
  const genreName = tg(genre as Genre)
  const title = `${tt('titlePrefix')} ${genreName}`
  return {
    title,
    description: `${title} — ${tt('subtitle')}`,
    alternates: localizedAlternates(locale, `/genre/${genre}/top`),
    openGraph: { title, type: 'website' },
  }
}

function GenreTopJsonLd({ genre, movies, locale }: { genre: string; movies: Awaited<ReturnType<typeof getMovies>>; locale: string }) {
  const isAr = locale === 'ar'
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `Top ${genre} Films`,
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


export default async function GenreTopPage({ params }: Props) {
  const { locale, genre } = await params
  setRequestLocale(locale)
  if (!GENRE_KEYS.includes(genre as Genre)) notFound()

  const genreKey = genre as Genre
  const movies = (await getMovies({ genre, sort: 'rating' }))

  const t = await getTranslations('home')
  const tg = await getTranslations('genres')
  const tt = await getTranslations('genreTop')
  const tm = await getTranslations('movie')

  const genreName = tg(genreKey)
  const pageTitle = `${tt('titlePrefix')} ${genreName}`

  return (
    <>
      <GenreTopJsonLd genre={genre} movies={movies} locale={locale} />
      <BreadcrumbJsonLd crumbs={[
        { name: pick(locale, 'الرئيسية', 'Home', 'Inicio'), url: `${SITE_URL}/${locale}` },
        { name: genreName, url: `${SITE_URL}/${locale}/genre/${genre}` },
        { name: tt('topLabel'), url: `${SITE_URL}/${locale}/genre/${genre}/top` },
      ]} />
      <Header locale={locale} />
      <main id="main-content" className="flex-1">
        <PageHead crumb={{ href: `/${locale}/genre/${genre}`, label: genreName }} title={pageTitle} sub={`${movies.length} ${t('filmsUnit')}، ${tt('subtitle')}`} />
        <div className="mx-auto max-w-7xl px-4">
          <nav aria-label={t('byGenreTitle')} className="-mx-4 mb-8 flex gap-1 overflow-x-auto px-4 [scrollbar-width:none]">
            {GENRE_KEYS.map((g) => (
              <Link key={g} href={`/${locale}/genre/${g}/top`} aria-current={genre === g ? 'page' : undefined} className="chip"><GenreIcon g={g} />{tg(g)}</Link>
            ))}
          </nav>
        </div>
        {/* Full ranked list */}
        <div className="mx-auto max-w-7xl px-4">{movies.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            <p>{t('noFilmsGenre')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {movies.slice(0, 100).map((movie, i) => (
              <div key={movie.slug} className="relative">
                <span className="absolute end-0 top-0 z-10 min-w-9 rounded-es-lg rounded-se-lg bg-void px-2 pt-0.5 text-center font-display text-xl tabular-nums">{i + 1}</span>
                <MovieCard movie={movie} locale={locale} />
              </div>
            ))}
          </div>
        )}</div>
      </main>
      <Footer locale={locale} />
    </>
  )
}
