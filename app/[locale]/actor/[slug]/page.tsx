import { Fragment } from 'react'
import { LOCALES } from '@/lib/types'
import { pick } from '@/lib/pick'
import { notFound } from 'next/navigation'
import { Metadata } from 'next'
import Link from 'next/link'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { getActorBySlug, getAllActors, MIN_ACTOR_FILMS } from '@/lib/movies'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import PageHead from '@/components/PageHead'
import MovieCard from '@/components/MovieCard'
import AdUnit from '@/components/AdUnit'
import BreadcrumbJsonLd from '@/components/BreadcrumbJsonLd'
import { filmCount, slugifyName } from '@/lib/movie-utils'
import { personName } from '@/lib/people-ar'
import { SITE_URL, localizedAlternates } from '@/lib/site'

interface Props { params: Promise<{ locale: string; slug: string }> }

// Actors with only a few films are rendered on demand and not indexed.
export async function generateStaticParams() {
  const actors = (await getAllActors()).filter((a) => a.movies.length >= MIN_ACTOR_FILMS)
  return LOCALES.flatMap((locale) =>
    actors.map((a) => ({ locale, slug: a.slug }))
  )
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const actor = (await getActorBySlug(slug))
  if (!actor) return {}
  const name = personName(actor.name, locale)
  const both = name === actor.name ? name : `${name} (${actor.name})`
  const sorted = [...actor.movies].sort((a, b) => b.rating_overall - a.rating_overall)
  const top3 = sorted.slice(0, 3).map((m) => (locale === 'ar' ? m.title_ar : m.title)).join(locale === 'ar' ? '، ' : ', ')
  const count = filmCount(actor.movies.length, locale)
  const title = pick(locale, `أفلام ${both} مرتبة حسب التقييم`, `${name} Movies, Ranked by Rating`, `Películas de ${name} ordenadas por nota`)
  const topPoster = sorted[0]?.poster_url
  return {
    title,
    description: pick(
      locale,
      `أفضل أفلام ${name} في قائمة واحدة: ${count} مع القصة والتقييم وأين تشاهدها. أعلاها تقييماً: ${top3}.`,
      `${name}'s best movies in one list: ${count} with plot, rating and where to watch. Highest rated: ${top3}.`,
      `Las mejores películas de ${name}: ${count} con sinopsis, nota y dónde verlas. Las mejor valoradas: ${top3}.`,
    ),
    alternates: localizedAlternates(locale, `/actor/${slug}`),
    ...(actor.movies.length < MIN_ACTOR_FILMS ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      title,
      type: 'profile',
      ...(topPoster ? { images: [{ url: topPoster }] } : {}),
    },
  }
}

function ActorJsonLd({ actor, locale }: { actor: Awaited<ReturnType<typeof getActorBySlug>>; locale: string }) {
  if (!actor) return null
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: personName(actor.name, locale),
    alternateName: actor.name,
    jobTitle: 'Actor',
    url: `${SITE_URL}/${locale}/actor/${actor.slug}`,
    performerIn: actor.movies.map((m) => ({
      '@type': 'Movie',
      name: locale === 'ar' ? m.title_ar : m.title,
      dateCreated: String(m.year),
      url: `${SITE_URL}/${locale}/movies/${m.slug}`,
    })),
  }
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
}

export default async function ActorPage({ params }: Props) {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const actor = (await getActorBySlug(slug))
  if (!actor) notFound()

  const isRTL = locale === 'ar'
  const name = personName(actor.name, locale)
  const tg = await getTranslations('genres')
  const sorted = [...actor.movies].sort((a, b) => b.rating_overall - a.rating_overall)
  const avgRating = (actor.movies.reduce((s, m) => s + m.rating_overall, 0) / actor.movies.length).toFixed(1)
  const years = actor.movies.map((m) => m.year)
  const yearRange = `${Math.min(...years)} – ${Math.max(...years)}`
  const topGenres = Object.entries(
    actor.movies.flatMap(m => m.genres).reduce((acc: Record<string, number>, g) => { acc[g] = (acc[g] || 0) + 1; return acc }, {})
  ).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([g]) => tg(g as any))

  const best = sorted[0]
  const newest = [...actor.movies].sort((a, b) => b.year - a.year)[0]
  const movieTitle = (m: typeof best) => (isRTL ? m.title_ar : m.title)
  const count = filmCount(actor.movies.length, locale)
  const intro = pick(
    locale,
    `في دليلنا ${count} يشارك فيها ${name}، من ${Math.min(...years)} إلى ${Math.max(...years)}. أعلاها تقييماً «${movieTitle(best)}» (${best.year}) بدرجة ${best.rating_overall}، وأحدثها «${movieTitle(newest)}» (${newest.year}).`,
    `Our guide has ${count} with ${name}, from ${Math.min(...years)} to ${Math.max(...years)}. The highest rated is ${movieTitle(best)} (${best.year}) with ${best.rating_overall}, and the most recent is ${movieTitle(newest)} (${newest.year}).`,
    `Nuestra guía tiene ${count} con ${name}, de ${Math.min(...years)} a ${Math.max(...years)}. La mejor valorada es ${movieTitle(best)} (${best.year}) con ${best.rating_overall} y la más reciente es ${movieTitle(newest)} (${newest.year}).`,
  )
  const byDirector = new Map<string, { slug: string; name: string; count: number }>()
  for (const m of actor.movies) {
    const slug = slugifyName(m.director || '')
    if (!slug) continue
    const entry = byDirector.get(slug) ?? { slug, name: isRTL ? m.director_ar : m.director, count: 0 }
    entry.count++
    byDirector.set(slug, entry)
  }
  const partners = [...byDirector.values()].filter((d) => d.count > 1).sort((a, b) => b.count - a.count).slice(0, 4)

  const LABELS: Record<string, Record<string, string>> = {
    films: { ar: 'فيلم', en: 'Films', es: 'Películas' },
    avgRating: { ar: 'متوسط التقييم', en: 'Avg Rating', es: 'Puntuación' },
    topGenres: { ar: 'أبرز الأنواع', en: 'Top Genres', es: 'Géneros' },
    allFilms: { ar: 'جميع الأفلام', en: 'All Films', es: 'Todas las películas' },
    actors: { ar: 'الممثلون', en: 'Actors', es: 'Actores' },
    period: { ar: 'الفترة', en: 'Period', es: 'Período' },
  }
  const L = (key: string) => LABELS[key]?.[locale] || LABELS[key]?.en || key

  return (
    <>
      <ActorJsonLd actor={actor} locale={locale} />
      <BreadcrumbJsonLd crumbs={[
        { name: pick(locale, 'الرئيسية', 'Home', 'Inicio'), url: `${SITE_URL}/${locale}` },
        { name: L('actors'), url: `${SITE_URL}/${locale}/actors` },
        { name, url: `${SITE_URL}/${locale}/actor/${slug}` },
      ]} />
      <Header locale={locale} />
      <main id="main-content" className="flex-1">
        <PageHead crumb={{ href: `/${locale}/actors`, label: L('actors') }} title={pick(locale, `أفلام ${name}`, `${name} Movies`, `Películas de ${name}`)} sub={<span className="flex flex-wrap gap-x-5">{isRTL && name !== actor.name && <bdi>{actor.name}</bdi>}<span>{actor.movies.length} {L('films')}</span><bdi>{yearRange}</bdi><span>{pick(locale, 'متوسط التقييم', 'average score', 'nota media')} <b className="text-marquee">{avgRating}</b></span></span>} />

        <div className="mx-auto max-w-7xl px-4">
          {/* Ad */}
          <AdUnit slot="6789012345" format="horizontal" className="rounded-xl overflow-hidden mb-8" />

          {/* Summary */}
          <div className="mb-10 max-w-3xl space-y-3 leading-relaxed text-gray-300">
            <p>{intro}</p>
            {partners.length > 0 && (
              <p>
                {pick(locale, 'مخرجون عمل معهم أكثر من مرة هنا: ', 'Directors with more than one film here: ', 'Directores con más de una película aquí: ')}
                {partners.map((d, i) => (
                  <span key={d.slug}>
                    {i > 0 && (isRTL ? '، ' : ', ')}
                    <Link href={`/${locale}/director/${d.slug}`} className="text-amber-400 hover:underline">{d.name}</Link>
                    {` (${d.count})`}
                  </span>
                ))}
              </p>
            )}
          </div>

          {/* Films Grid */}
          <div className="flex items-center gap-3 mb-6">
            <h2 className="font-display text-3xl">{L('allFilms')}</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {sorted.map((movie, i) => (
              <Fragment key={movie.slug}>
                <MovieCard movie={movie} locale={locale} />
                {i === 9 && (
                  <div className="col-span-2 sm:col-span-3 md:col-span-4 lg:col-span-5">
                    <AdUnit slot="7890123456" format="horizontal" className="rounded-xl overflow-hidden" />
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
