// Central affiliate links. Every link is built from the movie's own title, so
// movies added automatically every day get correct links with no manual work.
//
// Configure with environment variables (all optional):
//   NEXT_PUBLIC_AMAZON_TAG              Amazon Associates tracking id (e.g. cinereview-20)
//   NEXT_PUBLIC_AMAZON_DOMAIN           Amazon store domain (default www.amazon.com)
//   NEXT_PUBLIC_AFFILIATE_AMAZON_PRIME  Prime Video landing/affiliate URL
//   NEXT_PUBLIC_AFFILIATE_NORDVPN       NordVPN affiliate URL (Impact)
import { AFFILIATE_IDS } from './affiliates'

const AMAZON_TAG = process.env.NEXT_PUBLIC_AMAZON_TAG || AFFILIATE_IDS.amazon
const AMAZON_DOMAIN = process.env.NEXT_PUBLIC_AMAZON_DOMAIN || 'www.amazon.com'

function withTag(url: URL): string {
  if (AMAZON_TAG) url.searchParams.set('tag', AMAZON_TAG)
  return url.toString()
}

export const AFFILIATE_LINKS = {
  /** Prime Video search for this movie (Amazon "Prime Video" department). */
  primeVideoSearch(title: string, year?: number): string {
    if (process.env.NEXT_PUBLIC_AFFILIATE_AMAZON_PRIME) return process.env.NEXT_PUBLIC_AFFILIATE_AMAZON_PRIME
    const url = new URL(`https://${AMAZON_DOMAIN}/s`)
    url.searchParams.set('k', year ? `${title} ${year}` : title)
    url.searchParams.set('i', 'instant-video')
    return withTag(url)
  },
  /** Blu-ray / DVD search for this movie (Amazon "Movies & TV" department). */
  discSearch(title: string, year?: number): string {
    const url = new URL(`https://${AMAZON_DOMAIN}/s`)
    url.searchParams.set('k', `${title}${year ? ` ${year}` : ''} Blu-ray`)
    url.searchParams.set('i', 'movies-tv')
    return withTag(url)
  },
  nordvpn: process.env.NEXT_PUBLIC_AFFILIATE_NORDVPN || 'https://nordvpn.sjv.io/c/7544129/417838/7452',
} as const

/** rel attribute required on every affiliate link. */
export const AFFILIATE_REL = 'sponsored nofollow noopener noreferrer'
