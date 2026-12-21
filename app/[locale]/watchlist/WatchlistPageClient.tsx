'use client'

import PageHead from '@/components/PageHead'
import MovieCard from '@/components/MovieCard'

import { pick } from '@/lib/pick'
import { useEffect, useState } from 'react'
import Link from 'next/link'

const FALLBACK_POSTER = 'https://image.tmdb.org/t/p/w500/wwemzKWzjKYJFfCeiB57q3r4Bcm.png'

interface Movie {
  slug: string
  title: string
  title_ar: string
  year: number
  poster_url: string
  rating_overall: number
}


export default function WatchlistPageClient({ locale }: { locale: string }) {
  const [movies, setMovies] = useState<Movie[]>([])
  const [loaded, setLoaded] = useState(false)
  const isRTL = locale === 'ar'

  useEffect(() => {
    const slugs: string[] = JSON.parse(localStorage.getItem('watchlist') || '[]')
    if (slugs.length === 0) { setLoaded(true); return }

    fetch(`/api/watchlist?slugs=${slugs.join(',')}`)
      .then((r) => r.json())
      .then((data) => { setMovies(data); setLoaded(true) })
  }, [])

  const remove = (slug: string) => {
    const list: string[] = JSON.parse(localStorage.getItem('watchlist') || '[]')
    localStorage.setItem('watchlist', JSON.stringify(list.filter((s) => s !== slug)))
    setMovies((prev) => prev.filter((m) => m.slug !== slug))
  }

  if (!loaded) return <main className="min-h-[60vh] flex-1" />

  return (
    <main id="main-content" className="flex-1">
      <PageHead title={pick(locale, 'قائمة المشاهدة', 'Watchlist', 'Mi lista')} sub={movies.length ? `${movies.length} ${pick(locale, 'فيلم', 'films', 'películas')}` : undefined} />
      <div className="mx-auto max-w-7xl px-4">
        {movies.length === 0 ? (
          <div className="max-w-lg pb-16">
            <p className="text-lg text-gray-300">{pick(locale, 'قائمتك فارغة. اضغط «أضف لقائمتي» في صفحة أي فيلم وستجده هنا.', 'Nothing here yet. Tap “Add to list” on any film page and it will wait for you here.', 'Aún no hay nada. Pulsa «Añadir» en la página de una película y aparecerá aquí.')}</p>
            <Link href={`/${locale}/movies`} className="btn-yellow mt-6">{pick(locale, 'تصفح الأفلام', 'Browse films', 'Ver películas')}</Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {movies.map((m) => (
              <div key={m.slug}>
                <MovieCard movie={m} locale={locale} />
                <button onClick={() => remove(m.slug)} className="min-h-11 text-sm font-semibold text-gray-400 underline underline-offset-4 hover:text-white">{pick(locale, 'إزالة', 'Remove', 'Quitar')}</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
