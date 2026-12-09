import { MetadataRoute } from 'next'
import { getAllSlugs, getAllDirectors, getAvailableYears } from '@/lib/movies'
import { getAllBlogPosts } from '@/lib/blog'
import { COLLECTIONS } from '@/lib/collections'
import { GENRE_KEYS } from '@/lib/types'

const BASE_URL = 'https://cinereview-mu.vercel.app'

// Only submit ar + en to Google — crawl budget is limited for new sites.
// Other locales (fr, es, tr, de, ja, pt) stay accessible via hreflang but
// are not in the sitemap so Google focuses on the highest-value pages first.
const SITEMAP_LOCALES = ['ar', 'en'] as const

function localizedUrls(path: string, priority: number, changeFreq: MetadataRoute.Sitemap[0]['changeFrequency']) {
  return SITEMAP_LOCALES.map((locale) => ({
    url: `${BASE_URL}/${locale}${path}`,
    lastModified: new Date(),
    changeFrequency: changeFreq,
    priority,
  }))
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const slugs = (await getAllSlugs())

  return [
    // Home pages
    ...localizedUrls('', 1.0, 'daily'),
    // movie-of-day excluded — changes daily, causes duplicate content + noindex anyway
    // Movies index
    ...localizedUrls('/movies', 0.9, 'daily'),
    // Search
    ...localizedUrls('/search', 0.8, 'daily'),
    // Top rated + What's New
    ...localizedUrls('/top-rated', 0.9, 'weekly'),
    ...localizedUrls('/new', 0.9, 'daily'),
    // Genre pages
    ...GENRE_KEYS.flatMap((g) => localizedUrls(`/genre/${g}`, 0.7, 'weekly')),
    // Genre top pages
    ...GENRE_KEYS.flatMap((g) => localizedUrls(`/genre/${g}/top`, 0.8, 'weekly')),
    // Movie detail pages
    ...slugs.flatMap((slug) => localizedUrls(`/movies/${slug}`, 0.9, 'weekly')),
    // Blog index
    ...localizedUrls('/blog', 0.8, 'daily'),
    // Blog posts — exclude auto-generated thin-content posts (noindex: true)
    ...(await getAllBlogPosts()).filter((p) => !p.noindex).flatMap((p) => localizedUrls(`/blog/${p.slug}`, 0.7, 'weekly')),
    // Directors
    ...localizedUrls('/directors', 0.8, 'weekly'),
    ...(await getAllDirectors()).flatMap((d) => localizedUrls(`/director/${d.slug}`, 0.7, 'monthly')),
    // Actors excluded from sitemap — thin content, hurts crawl budget.
    // Pages are still accessible via internal links + hreflang.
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
