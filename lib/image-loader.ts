'use client'

// Serve images straight from their CDN instead of the Next.js image
// optimizer. On Cloudflare's free plan every /_next/image request would be a
// Worker invocation (100k/day cap); TMDB already hosts every size we need.

const TMDB = /^https:\/\/image\.tmdb\.org\/t\/p\/[a-z0-9]+\//
const TMDB_WIDTHS = [92, 154, 185, 342, 500, 780, 1280] as const

export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }) {
  if (TMDB.test(src)) {
    // "original" files can weigh several MB, so 1280px is the largest one used
    const size = TMDB_WIDTHS.find((w) => w >= width) ?? 1280
    return src.replace(TMDB, `https://image.tmdb.org/t/p/w${size}/`)
  }
  // Other hosts (Wikimedia, local /public files) are served as-is.
  return `${src}${src.includes('?') ? '&' : '?'}w=${width}`
}
