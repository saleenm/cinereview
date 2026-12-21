import { Fragment } from 'react'
import { filmCount } from '@/lib/movie-utils'
import { pick } from '@/lib/pick'
import { notFound } from 'next/navigation'
import { Metadata } from 'next'
import Link from 'next/link'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { getDirectorBySlug, getAllDirectors, MIN_DIRECTOR_FILMS } from '@/lib/movies'
import { LOCALES } from '@/lib/types'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import PageHead from '@/components/PageHead'
import MovieCard from '@/components/MovieCard'
import AdUnit from '@/components/AdUnit'
import BreadcrumbJsonLd from '@/components/BreadcrumbJsonLd'
import { SITE_URL } from '@/lib/site'

interface Props { params: Promise<{ locale: string; slug: string }> }

export async function generateStaticParams() {
  const directors = (await getAllDirectors()).filter((d) => d.movies.length >= MIN_DIRECTOR_FILMS)
  return LOCALES.flatMap((locale) =>
    directors.map((d) => ({ locale, slug: d.slug }))
  )
}

const BASE = SITE_URL
const LANGS = ['ar', 'en', 'es']

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const director = (await getDirectorBySlug(slug))
  if (!director) return {}
  const name = locale === 'ar' ? director.name_ar : director.name
  const top = [...director.movies].sort((a, b) => b.rating_overall - a.rating_overall)[0]
  const both = name === director.name ? name : `${name} (${director.name})`
  const title = pick(locale, `أفلام المخرج ${both} مرتبة حسب التقييم`, `${name} Movies, Ranked by Rating`, `Películas de ${name} ordenadas por nota`)
  const count = filmCount(director.movies.length, locale)
  const description = pick(locale, `أفلام المخرج ${name} في قائمة واحدة: ${count} مع القصة والأبطال والتقييم`, `${name}'s movies in one list: ${count} with plot, cast and rating`, `Películas de ${name}: ${count} con sinopsis, reparto y nota`)
  return {
    title,
    description: `${description} · ${locale === 'ar' ? top.title_ar : top.title} (${top.rating_overall})`,
    ...(director.movies.length < MIN_DIRECTOR_FILMS ? { robots: { index: false, follow: true } } : {}),
    alternates: {
      canonical: `${BASE}/${locale}/director/${slug}`,
      languages: Object.fromEntries(LANGS.map((l) => [l, `${BASE}/${l}/director/${slug}`])),
    },
    openGraph: { title, description, url: `${BASE}/${locale}/director/${slug}`, siteName: 'CineReview', type: 'profile' },
  }
}

function DirectorJsonLd({ director, locale }: { director: Awaited<ReturnType<typeof getDirectorBySlug>>; locale: string }) {
  if (!director) return null
  const name = locale === 'ar' ? director.name_ar : director.name
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name,
    jobTitle: 'Film Director',
    knowsAbout: 'Filmmaking',
    worksFor: { '@type': 'Organization', name: 'Film Industry' },
    filmography: director.movies.map((m) => ({
      '@type': 'Movie',
      name: m.title,
      dateCreated: String(m.year),
      url: `${SITE_URL}/${locale}/movies/${m.slug}`,
    })),
  }
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
}

export default async function DirectorPage({ params }: Props) {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const director = (await getDirectorBySlug(slug))
  if (!director) notFound()

  const t = await getTranslations('directorPage')
  const tm = await getTranslations('movie')
  const isRTL = locale === 'ar'
  const name = isRTL ? director.name_ar : director.name

  const sorted = [...director.movies].sort((a, b) => b.rating_overall - a.rating_overall)
  const avgRating = (director.movies.reduce((s, m) => s + m.rating_overall, 0) / director.movies.length).toFixed(1)
  const years = director.movies.map((m) => m.year)
  const yearRange = `${Math.min(...years)} – ${Math.max(...years)}`

  return (
    <>
      <DirectorJsonLd director={director} locale={locale} />
      <BreadcrumbJsonLd crumbs={[
        { name: pick(locale, 'الرئيسية', 'Home', 'Inicio'), url: `${SITE_URL}/${locale}` },
        { name: pick(locale, 'المخرجون', 'Directors', 'Directores'), url: `${SITE_URL}/${locale}/directors` },
        { name, url: `${SITE_URL}/${locale}/director/${slug}` },
      ]} />
      <Header locale={locale} />
      <main id="main-content" className="flex-1">
        <PageHead crumb={{ href: `/${locale}/directors`, label: t('allDirectors') }} title={name} sub={<span className="flex flex-wrap gap-x-5">{isRTL && name !== director.name && <bdi>{director.name}</bdi>}<span>{director.movies.length} {t('films')}</span><bdi>{yearRange}</bdi><span>{pick(locale, 'متوسط التقييم', 'average score', 'nota media')} <b className="text-marquee">{avgRating}</b></span></span>} />

        <div className="mx-auto max-w-7xl px-4">
          {/* Ad */}
          <AdUnit slot="2345678901" format="horizontal" className="rounded-xl overflow-hidden mb-8" />

          {/* Films Grid */}
          <div className="flex items-center gap-3 mb-6">
            <h2 className="font-display text-3xl">{t('allFilms')}</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {sorted.map((movie, i) => (
              <Fragment key={movie.slug}>
                <MovieCard movie={movie} locale={locale} />
                {i === 9 && (
                  <div className="col-span-2 sm:col-span-3 md:col-span-4 lg:col-span-5">
                    <AdUnit slot="3456789012" format="horizontal" className="rounded-xl overflow-hidden" />
                  </div>
                )}
              </Fragment>
            ))}
          </div>
        </div>
      </main>
      <Footer locale={locale} />
    </>
  )
}
