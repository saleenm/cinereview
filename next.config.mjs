import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin('./i18n/request.ts')

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Languages that were dropped in December 2026
  async redirects() {
    return [
      { source: '/:old(fr|tr|de|ja|pt)', destination: '/en', permanent: true },
      { source: '/:old(fr|tr|de|ja|pt)/:path*', destination: '/en/:path*', permanent: true },
    ]
  },
  images: {
    // Images load directly from TMDB/Wikimedia (see lib/image-loader.ts)
    loader: 'custom',
    loaderFile: './lib/image-loader.ts',
    remotePatterns: [
      { protocol: 'https', hostname: 'image.tmdb.org' },
      { protocol: 'https', hostname: 'upload.wikimedia.org' },
    ],
  },
}

export default withNextIntl(nextConfig)
