import { pick } from '@/lib/pick'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import Link from 'next/link'
import Image from 'next/image'
import { Metadata } from 'next'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import MovieCard from '@/components/MovieCard'
import BlogImage from '@/components/BlogImage'
import AdUnit from '@/components/AdUnit'
import VPNBanner from '@/components/VPNBanner'
import NewsletterForm from '@/components/NewsletterForm'
import { getMovies, getMovieBySlug, getMovieOfTheDay, getMovieDescription } from '@/lib/movies'
import { getRecentPosts, getPostData } from '@/lib/blog'
import { GENRE_KEYS } from '@/lib/types'
import { personName } from '@/lib/people-ar'
import FilmReel from '@/components/FilmReel'
import Rail from '@/components/Rail'
import { SITE_URL } from '@/lib/site'

interface Props { params: Promise<{ locale: string }> }

const BASE = SITE_URL

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  setRequestLocale(locale)
  const isAr = locale === 'ar'
  const topMovie = (await getMovies({ sort: 'rating', limit: 1 }))[0]
  const ogImage = topMovie?.backdrop_url || topMovie?.poster_url || `${BASE}/logos/icon-512.png`
  const title = pick(locale, 'سينيريفيو — اكتشف عوالم السينما', 'CineReview — Discover the World of Cinema', 'CineReview — Descubre el mundo del cine')
  const description = pick(locale, 'دليل عربي للأفلام: القصة والأبطال والتقييم وأين تشاهدها، مع قوائم أفلام كل ممثل ومخرج', 'Film guide with plots, casts, ratings and where to watch, plus full lists for actors and directors', 'Guía de películas: sinopsis, reparto, nota y dónde verlas, con listas por actor y director')
  return {
    title,
    description,
    alternates: {
      canonical: `${BASE}/${locale}`,
      languages: {
        ...Object.fromEntries(['ar', 'en', 'es'].map((l) => [l, `${BASE}/${l}`])),
        'x-default': `${BASE}/ar`,
      },
    },
    openGraph: { title, description, url: `${BASE}/${locale}`, siteName: 'CineReview', images: [{ url: ogImage, width: 1280, height: 720, alt: title }], type: 'website' },
    twitter: { card: 'summary_large_image', title, description, images: [ogImage] },
  }
}

function SiteJsonLd({ locale }: { locale: string }) {
  const isAr = locale === 'ar'
  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'CineReview',
    alternateName: 'سينيريفيو',
    url: BASE,
    description: pick(locale, 'دليل أفلام بالعربية والإنجليزية والإسبانية', 'Film guide in Arabic, English and Spanish', 'Guía de películas en árabe, inglés y español'),
    inLanguage: [locale],
    potentialAction: [
      {
        '@type': 'SearchAction',
        target: { '@type': 'EntryPoint', urlTemplate: `${BASE}/ar/search?q={search_term_string}` },
        'query-input': 'required name=search_term_string',
      },
      {
        '@type': 'SearchAction',
        target: { '@type': 'EntryPoint', urlTemplate: `${BASE}/en/search?q={search_term_string}` },
        'query-input': 'required name=search_term_string',
      },
    ],
  }
  const orgSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'CineReview',
    alternateName: 'سينيريفيو',
    url: BASE,
    logo: { '@type': 'ImageObject', url: `${BASE}/logos/icon-512.png`, width: 512, height: 512 },
    sameAs: [
      SITE_URL,
    ],
    description: pick(locale, 'دليل أفلام بالعربية والإنجليزية والإسبانية', 'Film guide in Arabic, English and Spanish', 'Guía de películas en árabe, inglés y español'),
  }
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }} />
    </>
  )
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('home')
  const tg = await getTranslations('genres')
  const tb = await getTranslations('blog')

  const movieOfDay = await getMovieOfTheDay()
  const allMovies = await getMovies()
  const topRated = await getMovies({ sort: 'rating', limit: 18 })
  const latestMovies = allMovies.slice(-18).reverse()
  const latestPosts = getRecentPosts(4)
  const isRTL = locale === 'ar'
  const name = (m: { title: string; title_ar: string }) => (isRTL ? m.title_ar : m.title)

  const picks = (await getMovies({ featured: true })).filter((m) => m.poster_url && m.backdrop_url).slice(0, 11)
  // The catalogue list has no story text, so the full record is read for these few
  const reel = (await Promise.all(picks.map(async (m) => (await getMovieBySlug(m.slug)) ?? m)))
    .map((m) => ({
      slug: m.slug, title: name(m), original: m.title, year: m.year, director: isRTL ? personName(m.director, locale) : m.director,
      score: m.rating_overall, line: getMovieDescription(m, locale).slice(0, 170), poster: m.poster_url, backdrop: m.backdrop_url!,
    }))

  // The best of them opens in the middle of the strip
  reel.splice(Math.floor(reel.length / 2), 0, ...reel.splice(0, 1))

  const genreRows = (await Promise.all((['action', 'drama', 'animation'] as const).map(async (genre) => ({
    genre, movies: await getMovies({ genre, sort: 'rating', limit: 14 }),
  })))).filter((r) => r.movies.length >= 4)
  const count = (n: number) => n.toLocaleString('en')

  const websiteSchema = {
    '@context': 'https://schema.org', '@type': 'WebSite', name: 'CineReview', url: BASE,
    potentialAction: { '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: `${BASE}/${locale}/search?q={search_term_string}` },
      'query-input': 'required name=search_term_string' },
  }
  const itemListSchema = {
    '@context': 'https://schema.org', '@type': 'ItemList', name: 'Top Rated Movies',
    url: `${BASE}/${locale}/top-rated`, numberOfItems: topRated.length,
    itemListElement: topRated.map((m, i) => ({
      '@type': 'ListItem', position: i+1,
      url: `${BASE}/${locale}/movies/${m.slug}`, name: m.title,
    })),
  }

  return (
    <>
      <SiteJsonLd locale={locale} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }} />
      <Header locale={locale} />

      <main id="main-content" className="flex-1">
        <FilmReel films={reel} locale={locale} heading={pick(locale, 'سينيريفيو، دليلك إلى ما تشاهده الليلة', 'CineReview, your guide to what to watch tonight', 'CineReview, tu guía de qué ver esta noche')} />

        <Rail locale={locale} title={pick(locale, 'أعلى الأفلام تقييماً', 'Highest rated films', 'Las mejor valoradas')} href={`/${locale}/top-rated`}>
          {topRated.map((m) => <MovieCard key={m.slug} movie={m} locale={locale} />)}
        </Rail>

        {/* Film of the day: one wide still, like the painted board over the door */}
        <section className="relative isolate mt-16 overflow-hidden bg-velvet">
          <div className="mx-auto grid max-w-7xl md:grid-cols-[1.25fr_1fr]">
            <div className="relative order-1 min-h-60 md:order-2 md:min-h-[27rem]">
              <Image src={movieOfDay.backdrop_url || movieOfDay.poster_url} alt="" fill sizes="(max-width: 768px) 100vw, 45vw" className="object-cover" />
            </div>
            <div className="order-2 flex flex-col justify-center px-4 py-10 md:order-1 md:pe-12">
              <h2 className="font-semibold">{t('filmOfDay')}{isRTL ? '، ' : ', '}{new Date().toLocaleDateString(isRTL ? 'ar-SA-u-ca-gregory-nu-latn' : locale, { day: 'numeric', month: 'long' })}</h2>
              <p className="mt-1 font-display text-5xl text-white md:text-7xl">{name(movieOfDay)}</p>
              <p className="mt-3 line-clamp-3 max-w-xl">{getMovieDescription(movieOfDay, locale)}</p>
              <Link href={`/${locale}/movies/${movieOfDay.slug}`} className="btn-yellow mt-6 self-start">{pick(locale, 'صفحة الفيلم', 'Open the film', 'Ver la película')}</Link>
            </div>
          </div>
        </section>

        <Rail locale={locale} title={pick(locale, 'أُضيفت حديثاً', 'Just added', 'Recién añadidas')} href={`/${locale}/movies`} more={pick(locale, `كل الأفلام (${count(allMovies.length)})`, `All ${count(allMovies.length)} films`, `Las ${count(allMovies.length)} películas`)}>
          {latestMovies.map((m) => <MovieCard key={m.slug} movie={m} locale={locale} />)}
        </Rail>

        <section className="mx-auto max-w-7xl px-4 pt-16">
          <h2 className="font-display text-3xl md:text-4xl">{pick(locale, 'ما مزاجك الليلة؟', 'What are you in the mood for?', '¿Qué te apetece hoy?')}</h2>
          <ul className="mt-4 flex flex-wrap gap-x-7 gap-y-1 md:gap-x-10">
            {GENRE_KEYS.map((g) => ({ g, n: allMovies.filter((m) => m.genres.includes(g)).length })).filter((x) => x.n > 0).map(({ g, n }) => (
              <li key={g}>
                <Link href={`/${locale}/genre/${g}`} className="group flex items-baseline gap-2 py-1.5">
                  <span className="font-display text-[clamp(2.3rem,9vw,4.4rem)] text-gray-300 transition-colors group-hover:text-marquee">{tg(g)}</span>
                  <span className="text-sm font-semibold text-gray-500">{n}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {genreRows.map(({ genre, movies }) => (
          <Rail key={genre} locale={locale} title={tg(genre)} href={`/${locale}/genre/${genre}`}>
            {movies.map((m) => <MovieCard key={m.slug} movie={m} locale={locale} />)}
          </Rail>
        ))}

        <AdUnit slot="2345678901" format="horizontal" className="mx-auto mt-12 max-w-7xl px-4" />

        <section className="mx-auto max-w-7xl px-4 pt-16">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-display text-3xl md:text-4xl">{tb('title')}</h2>
            <Link href={`/${locale}/blog`} className="flex min-h-11 items-center font-semibold text-marquee underline-offset-4 hover:underline">{tb('allArticles')}</Link>
          </div>
          <ul className="md:grid md:grid-cols-2 md:gap-x-12">
            {latestPosts.map((post) => {
              const d = getPostData(post, locale)
              return (
                <li key={post.slug} className="border-t border-gray-800">
                  <Link href={`/${locale}/blog/${post.slug}`} className="group flex items-center gap-4 py-4">
                    <span className="relative h-20 w-32 shrink-0 overflow-hidden rounded-lg bg-gray-800"><BlogImage src={post.image} alt="" className="object-cover" /></span>
                    <span><span className="line-clamp-2 font-bold leading-snug group-hover:text-marquee">{d.title}</span><span className="text-sm text-gray-500">{post.readTime} {tb('readTime')}</span></span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>

        <div className="mx-auto max-w-7xl px-4 pt-14"><VPNBanner locale={locale} variant="banner" /></div>
        <section className="mx-auto max-w-3xl px-4 pt-16">
          <h2 className="font-display text-3xl">{t('reviewMethodTitle')}</h2>
          <p className="mt-2 text-gray-400">{t('reviewMethodText')}</p>
          {process.env.NEXT_PUBLIC_NEWSLETTER === '1' && <div className="mt-8"><NewsletterForm locale={locale} /></div>}
        </section>
      </main>
      <Footer locale={locale} />
    </>
  )
}
