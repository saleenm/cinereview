import { getTranslations, setRequestLocale } from 'next-intl/server'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import PageHead from '@/components/PageHead'
import MovieCard from '@/components/MovieCard'
import { getMovies } from '@/lib/movies'
import { LOCALES } from '@/lib/types'
import AdUnit from '@/components/AdUnit'
import type { Metadata } from 'next'
import { SITE_URL } from '@/lib/site'

interface Props { params: Promise<{ locale: string }> }

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

const PAGE_META: Record<string, { title: string; description: string }> = {
  ar: { title: 'ما الجديد — أحدث الأفلام المضافة', description: 'آخر الأفلام التي أضفناها إلى سينيريفيو — اكتشف ما وصل جديداً' },
  en: { title: 'What\'s New — Latest Added Films', description: 'The newest films added to CineReview — discover what just arrived' },
  es: { title: 'Novedades — Últimas películas añadidas', description: 'Las películas más recientes añadidas a CineReview' },
}

const UI: Record<string, Record<string, string>> = {
  ar: { heading: 'ما الجديد', sub: 'أحدث الأفلام المضافة إلى موقعنا', badge: 'جديد', allLoaded: 'هذه جميع الأفلام المضافة حديثاً' },
  en: { heading: 'What\'s New', sub: 'The latest films added to our database', badge: 'New', allLoaded: 'All recently added films shown' },
  es: { heading: 'Novedades', sub: 'Las últimas películas añadidas', badge: 'Nuevo', allLoaded: 'Todos los filmes recientes mostrados' },
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  setRequestLocale(locale)
  const m = PAGE_META[locale] || PAGE_META.en
  return {
    title: m.title,
    description: m.description,
    alternates: { canonical: `${SITE_URL}/${locale}/new` },
  }
}

export default async function NewMoviesPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const isRTL = locale === 'ar'
  const ui = UI[locale] || UI.en

  // Recently added = last N movies pushed to the array (reversed)
  const movies = (await getMovies({ sort: 'recent', limit: 60 }))

  return (
    <>
      <Header locale={locale} />

      <main id="main-content" className="flex-1">

        <PageHead title={ui.heading} sub={ui.sub} />
        <div className="mx-auto max-w-7xl px-4">
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {movies.map((movie) => <MovieCard key={movie.slug} movie={movie} locale={locale} />)}
          </div>
          <AdUnit slot="3987654321" format="horizontal" className="mt-10" />
        </div>
        <p className="text-center text-gray-600 text-sm mt-12">{ui.allLoaded}</p>
      </main>

      <Footer locale={locale} />
    </>
  )
}
