import { MetadataRoute } from 'next'
import { getIndexableSlugs, getAllDirectors, getAllActors, getAvailableYears, MIN_ACTOR_FILMS, MIN_DIRECTOR_FILMS } from '@/lib/movies'
import { getAllBlogPosts } from '@/lib/blog'
import { COLLECTIONS } from '@/lib/collections'
import { GENRE_KEYS, LOCALES } from '@/lib/types'
import { SITE_URL } from '@/lib/site'

const BASE_URL = SITE_URL

const SITEMAP_LOCALES = LOCALES

function localizedUrls(path: string, priority: number, changeFreq: MetadataRoute.Sitemap[0]['changeFrequency']) {
  return SITEMAP_LOCALES.map((locale) => ({
    url: `${BASE_URL}/${locale}${path}`,
    changeFrequency: changeFreq,
    priority,
  }))
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const movieUrls = (await Promise.all(
    LOCALES.map(async (locale) => (await getIndexableSlugs(locale)).map((slug) => ({ url: `${BASE_URL}/${locale}/movies/${slug}` })))
  )).flat()

  return [
    // Home pages
    ...localizedUrls('', 1.0, 'daily'),
    // movie-of-day excluded — changes daily, causes duplicate content + noindex anyway
    // Movies index
    ...localizedUrls('/movies', 0.9, 'daily'),
    // Top rated + What's New
    ...localizedUrls('/top-rated', 0.9, 'weekly'),
    ...localizedUrls('/new', 0.9, 'daily'),
    // Genre pages
    ...GENRE_KEYS.flatMap((g) => localizedUrls(`/genre/${g}`, 0.7, 'weekly')),
    // Genre top pages
    ...GENRE_KEYS.flatMap((g) => localizedUrls(`/genre/${g}/top`, 0.8, 'weekly')),
    // Movie detail pages
    ...movieUrls,
    // Blog index
    ...localizedUrls('/blog', 0.8, 'daily'),
    // Blog posts — exclude auto-generated thin-content posts (noindex: true)
    ...(await getAllBlogPosts()).filter((p) => !p.noindex).flatMap((p) => localizedUrls(`/blog/${p.slug}`, 0.7, 'weekly')),
    // Directors
    ...localizedUrls('/directors', 0.8, 'weekly'),
    ...(await getAllDirectors()).filter((d) => d.movies.length >= MIN_DIRECTOR_FILMS).flatMap((d) => localizedUrls(`/director/${d.slug}`, 0.7, 'monthly')),
    // Actors with enough films to be worth a visit
    ...localizedUrls('/actors', 0.8, 'weekly'),
    ...(await getAllActors()).filter((a) => a.movies.length >= MIN_ACTOR_FILMS).flatMap((a) => localizedUrls(`/actor/${a.slug}`, 0.7, 'weekly')),
    // Best-of years
    ...localizedUrls('/best-of', 0.8, 'monthly'),
    ...(await getAvailableYears()).flatMap((y) => localizedUrls(`/best-of/${y}`, 0.7, 'monthly')),
    // Collections
    ...COLLECTIONS.map((c) => localizedUrls(`/collection/${c.slug}`, 0.8, 'weekly')).flat(),
    // Map, podcast (search & compare excluded — noindex pages)
    ...localizedUrls('/map', 0.7, 'monthly'),
    ...localizedUrls('/podcast', 0.7, 'weekly'),
    ...localizedUrls('/streaming', 0.8, 'monthly'),
    ...localizedUrls('/about', 0.5, 'monthly'),
    ...localizedUrls('/privacy', 0.3, 'yearly'),
    // Note: /profile, /watchlist, /list/create excluded (robots.txt disallow)
  ]
}
