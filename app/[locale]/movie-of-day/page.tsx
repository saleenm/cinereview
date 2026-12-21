import { pick } from '@/lib/pick'
import { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { getMovieOfTheDay, getMovies, getMovieDescription } from '@/lib/movies'
import Header from '@/components/Header'
import { LOCALES } from '@/lib/types'
import Footer from '@/components/Footer'
import MovieCard from '@/components/MovieCard'
import ShareButton from '@/components/ShareButton'
import AdUnit from '@/components/AdUnit'
import WatchlistButton from '@/components/WatchlistButton'
import PushNotificationButton from '@/components/PushNotificationButton'
import BreadcrumbJsonLd from '@/components/BreadcrumbJsonLd'
import { SITE_URL } from '@/lib/site'

interface Props { params: Promise<{ locale: string }> }

export async function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

const BASE = SITE_URL
const LANGS = ['ar', 'en', 'es']

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  setRequestLocale(locale)
  const movie = (await getMovieOfTheDay())
  const t = await getTranslations('movieOfDay')
  const title = `${t('title')} — ${locale === 'ar' ? movie.title_ar : movie.title}`
  const description = t('subtitle')
  return {
    title,
    description,
    alternates: {
      canonical: `${BASE}/${locale}/movie-of-day`,
      languages: Object.fromEntries(LANGS.map((l) => [l, `${BASE}/${l}/movie-of-day`])),
    },
    openGraph: { title, description, images: [movie.backdrop_url || movie.poster_url], type: 'website', siteName: 'CineReview' },
    robots: { index: false, follow: true },
  }
}

export default async function MovieOfDayPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const movie = (await getMovieOfTheDay())
  const t = await getTranslations('movieOfDay')
  const tm = await getTranslations('movie')
  const tg = await getTranslations('genres')
  const isRTL = locale === 'ar'

  const title = isRTL ? movie.title_ar : movie.title
  const director = isRTL ? movie.director_ar : movie.director
  const description = getMovieDescription(movie, locale)

  // Previous 6 films of the day (days -1 to -6)
  const allMovies = (await getMovies())
  const now = new Date()
  const dayOfYear = Math.floor((now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 86400000)
  const pastFilms = Array.from({ length: 6 }, (_, i) => {
    const idx = ((dayOfYear - (i + 1)) % allMovies.length + allMovies.length) % allMovies.length
    return allMovies[idx]
  })

  const today = new Date().toLocaleDateString(locale === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : locale, {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })

  const shareUrl = `${SITE_URL}/${locale}/movie-of-day`
  const shareText = `${t('title')}: ${title} — ${movie.rating_overall}/10`

  return (
    <>
      <BreadcrumbJsonLd crumbs={[
        { name: pick(locale, 'الرئيسية', 'Home', 'Inicio'), url: `${SITE_URL}/${locale}` },
        { name: t('title'), url: shareUrl },
      ]} />
      <Header locale={locale} />
      <main id="main-content" className="flex-1">
        <section className="bg-velvet">
          <div className="relative aspect-[16/10] overflow-hidden md:aspect-[21/9]">
            <Image src={movie.backdrop_url || movie.poster_url} alt="" fill className="object-cover" priority sizes="100vw" />
          </div>
          <div className="mx-auto max-w-7xl px-4 pb-10 pt-7">
            <p className="font-semibold">{t('title')}، {today}</p>
            <h1 className="mt-1 font-display text-[clamp(3rem,12vw,6.5rem)] text-white">{title}</h1>
            <p className="mt-2 text-lg"><b className="text-marquee">{movie.rating_overall.toFixed(1)}</b> · {movie.year} · {director} · {movie.duration} {tm('minutes')} · {movie.genres.map((g) => tg(g)).join('، ')}</p>
            <p className="mt-4 max-w-2xl text-lg">{description.slice(0, 300)}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={`/${locale}/movies/${movie.slug}`} className="btn-yellow">{t('readFullReview')}</Link>
              <WatchlistButton slug={movie.slug} title={movie.title} variant="cine" addLabel={tm('addToList')} savedLabel={tm('inMyList')} />
              {movie.trailer_url && <a href={movie.trailer_url} target="_blank" rel="noopener noreferrer" className="btn-ghost">{tm('watchTrailer')}</a>}
              {process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && <PushNotificationButton locale={locale} />}
            </div>
            <div className="mt-3 max-w-60"><ShareButton title={title} /></div>
          </div>
        </section>
        <section className="mx-auto max-w-7xl px-4 pt-14">
          <h2 className="mb-5 font-display text-3xl md:text-4xl">{t('previousFilms')}</h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {pastFilms.map((m, i) => (
              <div key={m.slug}>
                <p className="mb-2 text-sm font-semibold text-gray-400">{new Date(now.getTime() - (i + 1) * 86400000).toLocaleDateString(isRTL ? 'ar-SA-u-ca-gregory-nu-latn' : locale, { weekday: 'long', day: 'numeric', month: 'short' })}</p>
                <MovieCard movie={m} locale={locale} />
              </div>
            ))}
          </div>
        </section>
        <AdUnit slot="8765432109" format="horizontal" className="mt-8 rounded-xl overflow-hidden" />
      </main>
      <Footer locale={locale} />
    </>
  )
}
