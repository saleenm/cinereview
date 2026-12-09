// Public site address. Set NEXT_PUBLIC_SITE_URL at build time (e.g. your custom
// domain or https://cinereview.<account>.workers.dev). Used for canonical URLs,
// hreflang alternates, sitemap, robots.txt, JSON-LD and share links.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://cinereview-mu.vercel.app').replace(/\/$/, '')
export const SITE_HOST = new URL(SITE_URL).host
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || `contact@${SITE_HOST}`

const LOCALES = ['ar', 'en', 'fr', 'es', 'tr', 'de', 'ja', 'pt']

/**
 * Canonical + hreflang alternates for a localized page.
 * `path` is the part after the locale, e.g. '/best-of/2020' ('' for home).
 */
export function localizedAlternates(locale: string, path: string) {
  return {
    canonical: `${SITE_URL}/${locale}${path}`,
    languages: {
      ...Object.fromEntries(LOCALES.map((l) => [l, `${SITE_URL}/${l}${path}`])),
      'x-default': `${SITE_URL}/ar${path}`,
    },
  }
}
