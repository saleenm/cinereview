import { pick } from '@/lib/pick'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { Metadata } from 'next'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import PageHead from '@/components/PageHead'
import GenreIcon from '@/components/GenreIcon'
import MovieCard from '@/components/MovieCard'
import Link from 'next/link'
import { getMovies } from '@/lib/movies'
import { SlidersHorizontal } from 'lucide-react'
import { GENRE_KEYS } from '@/lib/types'
import AdUnit from '@/components/AdUnit'
import { SITE_URL } from '@/lib/site'

const BASE = SITE_URL

export async function generateMetadata({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ genre?: string; sort?: string; decade?: string; rating?: string; lang?: string; page?: string }> }): Promise<Metadata> {
  const { locale } = await params
  setRequestLocale(locale)
  const sp = await searchParams
  const isAr = locale === 'ar'
  const top = (await getMovies({ sort: 'rating', limit: 1 }))[0]
  const ogImage = top?.backdrop_url || `${BASE}/logos/icon-512.png`
  const title = pick(locale, 'جميع الأفلام | سينيريفيو', 'All Movies | CineReview', 'Todas las películas | CineReview')
  const description = pick(locale, 'تصفّح الأفلام حسب النوع والتقييم والعقد', 'Browse films by genre, rating and decade', 'Explora películas por género, nota y década')
  const hasFilters = !!(sp.genre || sp.decade || sp.lang || sp.rating || (sp.sort && sp.sort !== 'rating') || (sp.page && parseInt(sp.page) > 1))
  return {
    title, description,
    robots: hasFilters ? { index: false, follow: true } : { index: true, follow: true },
    alternates: { canonical: `${BASE}/${locale}/movies` },
    openGraph: { title, description, images: [{ url: ogImage, width: 1280, height: 720 }], siteName: 'CineReview' },
    twitter: { card: 'summary_large_image', title, images: [ogImage] },
  }
}

const PER_PAGE = 48

interface Props {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ genre?: string; sort?: string; decade?: string; rating?: string; lang?: string; page?: string }>
}

const DECADES = ['1940','1950','1960','1970','1980','1990','2000','2010','2020']
const RATING_OPTIONS = [{ value: '7', label: '7+' }, { value: '8', label: '8+' }, { value: '9', label: '9+' }]
const LANG_OPTIONS = [
  { value: 'en', label: 'English' },
  { value: 'ko', label: '한국어' },
  { value: 'ja', label: '日本語' },
  { value: 'ar', label: 'عربي' },
  { value: 'fr', label: 'Français' },
  { value: 'it', label: 'Italiano' },
  { value: 'tr', label: 'Türkçe' },
]

export default async function MoviesPage({ params, searchParams }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const { genre: qGenre, sort: qSort, decade: qDecade, rating: qRating, lang: qLang, page: qPage } = await searchParams
  const t = await getTranslations('home')
  const tg = await getTranslations('genres')
  const tf = await getTranslations('filter')

  const activeGenre  = qGenre  || 'all'
  const activeSort   = (qSort as any) || 'rating'
  const activeDecade = qDecade || 'all'
  const activeRating = qRating || 'all'
  const activeLang   = qLang   || 'all'
  const activePage   = Math.max(1, parseInt(qPage || '1'))

  const allFiltered = (await getMovies({
    genre:     activeGenre  !== 'all' ? activeGenre  : undefined,
    sort:      activeSort,
    decade:    activeDecade !== 'all' ? activeDecade : undefined,
    minRating: activeRating !== 'all' ? parseFloat(activeRating) : undefined,
    language:  activeLang   !== 'all' ? activeLang   : undefined,
  }))
  const totalPages = Math.ceil(allFiltered.length / PER_PAGE)
  const movies = allFiltered.slice((activePage - 1) * PER_PAGE, activePage * PER_PAGE)

  const activeFiltersCount = [
    activeGenre  !== 'all',
    activeDecade !== 'all',
    activeRating !== 'all',
    activeLang   !== 'all',
    activeSort   !== 'rating',
  ].filter(Boolean).length

  function buildUrl(p: Record<string, string>) {
    const merged = {
      ...(activeGenre  !== 'all'    ? { genre:  activeGenre  } : {}),
      ...(activeSort   !== 'rating' ? { sort:   activeSort   } : {}),
      ...(activeDecade !== 'all'    ? { decade: activeDecade } : {}),
      ...(activeRating !== 'all'    ? { rating: activeRating } : {}),
      ...(activeLang   !== 'all'    ? { lang:   activeLang   } : {}),
      ...p,
    }
    const qs = Object.entries(merged)
      .filter(([, v]) => v && v !== 'all' && v !== '1')
      .map(([k, v]) => `${k}=${v}`).join('&')
    return `/${locale}/movies${qs ? '?' + qs : ''}`
  }

  const isRTL = locale === 'ar'

  const BASE = SITE_URL
  const moviesSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Movies',
    url: `${BASE}/${locale}/movies`,
    numberOfItems: allFiltered.length,
    itemListElement: movies.slice(0, 50).map((m, i) => ({
      '@type': 'ListItem',
      position: (activePage - 1) * PER_PAGE + i + 1,
      url: `${BASE}/${locale}/movies/${m.slug}`,
      name: m.title,
    })),
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(moviesSchema) }} />
      <Header locale={locale} />
      <main id="main-content" className="flex-1">

        <PageHead title={t('allFilms')} sub={`${allFiltered.length.toLocaleString('en')} ${t('filmsUnit')}`} />

        <div className="mx-auto max-w-7xl px-4">
          {/* Filters are plain links, so they work before the page finishes loading */}
          <nav aria-label={pick(locale, 'النوع', 'Genre', 'Género')} className="-mx-4 flex gap-1 overflow-x-auto px-4 [scrollbar-width:none]">
            <Link scroll={false} href={buildUrl({ genre: 'all', page: '1' })} aria-current={activeGenre === 'all' ? 'page' : undefined} className="chip">{tg('all')}</Link>
            {GENRE_KEYS.map((g) => <Link scroll={false} key={g} href={buildUrl({ genre: g, page: '1' })} aria-current={activeGenre === g ? 'page' : undefined} className="chip"><GenreIcon g={g} />{tg(g)}</Link>)}
          </nav>
          <details open={activeDecade !== 'all' || activeRating !== 'all' || activeLang !== 'all' || activeSort !== 'rating'} className="group mb-8 mt-2 border-b border-gray-800 pb-3">
            <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 font-semibold [&::-webkit-details-marker]:hidden">
              <SlidersHorizontal size={18} aria-hidden />{pick(locale, 'العقد والتقييم واللغة والترتيب', 'Decade, score, language and order', 'Década, nota, idioma y orden')}
              {activeFiltersCount > 0 && <Link href={`/${locale}/movies`} className="ms-auto grid min-h-11 place-items-center text-marquee underline underline-offset-4">{pick(locale, 'إعادة ضبط', 'Reset', 'Quitar filtros')}</Link>}
            </summary>
            {[
              { label: t('decade'), key: 'decade', active: activeDecade, options: DECADES.map((d) => ({ value: d, label: isRTL ? d : `${d}s` })) },
              { label: tf('minRating'), key: 'rating', active: activeRating, options: RATING_OPTIONS },
              { label: tf('language'), key: 'lang', active: activeLang, options: LANG_OPTIONS },
              { label: t('sortBy'), key: 'sort', active: activeSort, options: [{ value: 'rating', label: t('topRatedTitle') }, { value: 'year', label: t('newestSort') }] },
            ].map((row) => (
              <div key={row.key} className="flex items-center gap-3">
                <span className="w-20 shrink-0 text-sm text-gray-400">{row.label}</span>
                <div className="flex gap-1 overflow-x-auto py-1 [scrollbar-width:none]">
                  {row.key !== 'sort' && <Link scroll={false} href={buildUrl({ [row.key]: 'all', page: '1' })} aria-current={row.active === 'all' ? 'page' : undefined} className="chip">{tg('all')}</Link>}
                  {row.options.map((o) => <Link scroll={false} key={o.value} href={buildUrl({ [row.key]: o.value, page: '1' })} aria-current={row.active === o.value ? 'page' : undefined} className="chip">{o.label}</Link>)}
                </div>
              </div>
            ))}
          </details>

          {/* ── MOVIE GRID ── */}
          {movies.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {movies.map((m) => (
                <MovieCard key={m.slug} movie={m} locale={locale} />
              ))}
            </div>
          ) : (
            <div className="text-center py-24 text-gray-500">
                            <p className="text-lg font-semibold">{t('noFilms')}</p>
              <Link href={`/${locale}/movies`} className="mt-4 inline-block text-amber-400 hover:text-amber-300 text-sm transition-colors">
                {pick(locale, 'عرض جميع الأفلام', 'Show all films', 'Ver todas las películas')} →
              </Link>
            </div>
          )}

          <AdUnit slot="0987654321" format="horizontal" className="mt-8 rounded-xl overflow-hidden" />

          {/* ── PAGINATION ── */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-10">
              {/* Prev */}
              <Link href={activePage > 1 ? buildUrl({ page: String(activePage - 1) }) : '#'}
                className={`w-10 h-10 flex items-center justify-center rounded-xl text-sm font-bold transition-all border ${
                  activePage > 1
                    ? 'bg-gray-800/80 text-gray-300 border-gray-700/60 hover:bg-gray-700 hover:text-white'
                    : 'opacity-30 pointer-events-none bg-gray-900 text-gray-600 border-gray-800'
                }`}>
                {isRTL ? '›' : '‹'}
              </Link>

              {Array.from({ length: Math.min(7, totalPages) }, (_, i) => {
                const p = activePage <= 4
                  ? i + 1
                  : activePage >= totalPages - 3
                  ? totalPages - 6 + i
                  : activePage - 3 + i
                if (p < 1 || p > totalPages) return null
                return (
                  <Link key={p} href={buildUrl({ page: String(p) })}
                    className={`w-10 h-10 flex items-center justify-center rounded-xl text-sm font-bold transition-all border ${
                      activePage === p
                        ? 'bg-amber-500 text-gray-950 border-amber-500 shadow-lg shadow-amber-500/25'
                        : 'bg-gray-800/80 text-gray-400 border-gray-700/60 hover:bg-gray-700 hover:text-white'
                    }`}>{p}</Link>
                )
              })}

              {/* Next */}
              <Link href={activePage < totalPages ? buildUrl({ page: String(activePage + 1) }) : '#'}
                className={`w-10 h-10 flex items-center justify-center rounded-xl text-sm font-bold transition-all border ${
                  activePage < totalPages
                    ? 'bg-gray-800/80 text-gray-300 border-gray-700/60 hover:bg-gray-700 hover:text-white'
                    : 'opacity-30 pointer-events-none bg-gray-900 text-gray-600 border-gray-800'
                }`}>
                {isRTL ? '‹' : '›'}
              </Link>
            </div>
          )}

          {/* Page info */}
          {totalPages > 1 && (
            <p className="text-center text-xs text-gray-600 mt-3">
              {pick(locale, `صفحة ${activePage} من ${totalPages}`, `Page ${activePage} of ${totalPages}`, `Página ${activePage} de ${totalPages}`)}
            </p>
          )}

        </div>
      </main>
      <Footer locale={locale} />
    </>
  )
}
