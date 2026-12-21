'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import { pick } from '@/lib/pick'
import { useTranslations } from 'next-intl'
import { GENRE_KEYS } from '@/lib/types'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import PageHead from '@/components/PageHead'
import MovieCard from '@/components/MovieCard'
import GenreIcon from '@/components/GenreIcon'
import AdUnit from '@/components/AdUnit'

interface Movie {
  slug: string; title: string; title_ar: string; year: number
  director: string; director_ar: string; rating_overall: number
  imdb_rating: number; poster_url: string; genres: string[]
  language: string; duration: number
}

const LABELS: Record<string, Record<string, string>> = {
  title:       { ar: 'البحث في الأفلام', en: 'Search Films', es: 'Buscar' },
  placeholder: { ar: 'اسم الفيلم، المخرج، الممثل...', en: 'Film title, director, actor...', es: 'Título, director...' },
  filters:     { ar: 'تصفية', en: 'Filters', es: 'Filtros' },
  allGenres:   { ar: 'كل الأنواع', en: 'All Genres', es: 'Todos géneros' },
  sortBy:      { ar: 'الترتيب حسب', en: 'Sort by', es: 'Ordenar por' },
  rating:      { ar: 'التقييم', en: 'Rating', es: 'Calificación' },
  year:        { ar: 'السنة', en: 'Year', es: 'Año' },
  results:     { ar: 'نتيجة', en: 'results', es: 'resultados' },
  noResults:   { ar: 'لا توجد نتائج', en: 'No results found', es: 'Sin resultados' },
}

const SORT_OPTIONS = [
  { value: 'rating', key: 'rating' },
  { value: 'year_desc', key: 'year' },
  { value: 'year_asc', key: 'year' },
]

export default function SearchPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const tg = useTranslations('genres')
  const locale = (params?.locale as string) || 'en'

  const L = (k: string) => LABELS[k]?.[locale] || LABELS[k]?.en || k

  const [q, setQ] = useState(searchParams.get('q') || '')
  const [genre, setGenre] = useState(searchParams.get('genre') || '')
  const [sort, setSort] = useState(searchParams.get('sort') || 'rating')
  const [results, setResults] = useState<Movie[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const PER_PAGE = 24

  const doSearch = useCallback(async (query: string, genreFilter: string, sortBy: string, pg: number) => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ q: query, locale, limit: '200' })
      if (genreFilter) params.set('genre', genreFilter)
      const res = await fetch(`/api/search?${params}`)
      const data = await res.json()
      let movies: Movie[] = data.results || []

      // Sort
      if (sortBy === 'rating') movies.sort((a, b) => b.rating_overall - a.rating_overall)
      else if (sortBy === 'year_desc') movies.sort((a, b) => b.year - a.year)
      else if (sortBy === 'year_asc') movies.sort((a, b) => a.year - b.year)

      setTotal(movies.length)
      setResults(movies.slice((pg - 1) * PER_PAGE, pg * PER_PAGE))
    } catch { setResults([]) }
    setLoading(false)
  }, [locale])

  useEffect(() => {
    doSearch(q, genre, sort, page)
    // Update URL
    const url = new URL(window.location.href)
    if (q) url.searchParams.set('q', q); else url.searchParams.delete('q')
    if (genre) url.searchParams.set('genre', genre); else url.searchParams.delete('genre')
    url.searchParams.set('sort', sort)
    window.history.replaceState({}, '', url.toString())
  }, [q, genre, sort, page, doSearch])

  const GENRES = GENRE_KEYS

  const totalPages = Math.ceil(total / PER_PAGE)

  return (
    <>
      <Header locale={locale} />
      <main id="main-content" className="flex-1">
        <PageHead title={L('title')} />
        <div className="mx-auto max-w-7xl px-4">
        <input
          type="search" value={q} autoFocus aria-label={L('placeholder')} placeholder={L('placeholder')}
          onChange={(e) => { setQ(e.target.value); setPage(1) }}
          className="bare h-16 w-full rounded-xl bg-gray-800 px-5 text-xl outline-none placeholder:text-gray-400 focus:ring-2 focus:ring-marquee"
        />
        <div className="-mx-4 mt-3 flex gap-1 overflow-x-auto px-4 [scrollbar-width:none]">
          <button onClick={() => { setGenre(''); setPage(1) }} aria-current={!genre || undefined} className="chip">{L('allGenres')}</button>
          {GENRES.map((g) => <button key={g} onClick={() => { setGenre(g === genre ? '' : g); setPage(1) }} aria-current={genre === g || undefined} className="chip"><GenreIcon g={g} />{tg(g)}</button>)}
        </div>
        <div className="mb-5 mt-4 flex items-center justify-between gap-4">
          <p className="text-gray-400" aria-live="polite">{!loading && `${total} ${L('results')}`}</p>
          <select value={sort} aria-label={L('sortBy')} onChange={(e) => { setSort(e.target.value); setPage(1) }} className="h-11 rounded-lg bg-gray-800 px-3 font-semibold">
            <option value="rating">{L('rating')}</option>
            <option value="year_desc">{pick(locale, 'الأحدث', 'Newest', 'Más recientes')}</option>
            <option value="year_asc">{pick(locale, 'الأقدم', 'Oldest', 'Más antiguas')}</option>
          </select>
        </div>
        {loading ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">{Array.from({ length: 12 }, (_, i) => <span key={i} className="poster animate-pulse" />)}</div>
        ) : results.length === 0 ? (
          <p className="py-20 text-center text-lg text-gray-400">{L('noResults')}</p>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">{results.map((m) => <MovieCard key={m.slug} movie={m} locale={locale} />)}</div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              className="btn-ghost disabled:opacity-40">
              {pick(locale, 'السابق', 'Previous', 'Anterior')}
            </button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const p = page <= 3 ? i + 1 : page >= totalPages - 2 ? totalPages - 4 + i : page - 2 + i
              if (p < 1 || p > totalPages) return null
              return (
                <button key={p} onClick={() => setPage(p)}
                  className={`size-11 rounded-xl font-bold transition-colors ${page === p ? 'bg-amber-500 text-gray-950' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}>
                  {p}
                </button>
              )
            })}
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
              className="btn-ghost disabled:opacity-40">
              {pick(locale, 'التالي', 'Next', 'Siguiente')}
            </button>
          </div>
        )}
        <AdUnit slot="6543210987" format="horizontal" className="mt-8 rounded-xl overflow-hidden" />
        </div>
      </main>
      <Footer locale={locale} />
    </>
  )
}
