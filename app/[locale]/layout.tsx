import React from 'react'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server'
import { Cairo, Cinzel, Noto_Sans_JP } from 'next/font/google'
import { RTL_LOCALES } from '@/lib/types'
import PageTransition from '@/components/PageTransition'
import type { Metadata, Viewport } from 'next'
import { SITE_URL } from '@/lib/site'
import '../globals.css'

const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  variable: '--font-cairo',
  weight: ['300', '400', '500', '600', '700', '800', '900'],
})

const cinzel = Cinzel({
  subsets: ['latin'],
  variable: '--font-cinzel',
  weight: ['400', '700', '900'],
})

const notoJP = Noto_Sans_JP({
  subsets: ['latin'],
  variable: '--font-noto-jp',
  weight: ['400', '500', '700'],
})

interface Props {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}

export async function generateStaticParams() {
  return ['ar', 'en', 'fr', 'es', 'tr', 'de', 'ja', 'pt'].map((locale) => ({ locale }))
}

export const viewport: Viewport = {
  themeColor: '#f59e0b',
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: 'site' })
  const BASE = SITE_URL
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t('name'), template: `%s | ${t('name')}` },
    description: t('description'),
    robots: { index: true, follow: true },
    keywords: ['movie reviews', 'film ratings', 'cinema', 'تقييمات أفلام', 'سينما', 'مراجعات'],
    manifest: '/manifest.json',
    appleWebApp: { capable: true, statusBarStyle: 'black-translucent' },
    openGraph: {
      siteName: 'CineReview',
      type: 'website',
      images: [{ url: `${BASE}/${locale}/opengraph-image`, width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image',
      images: [`${BASE}/${locale}/opengraph-image`],
    },
    other: {
      'impact-site-verification': '7ccaeef5-42ae-4b3e-a23c-20dce7667066',
    },
  }
}

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'CineReview',
  url: SITE_URL,
  description: 'Movie reviews, ratings, and analysis in 8 languages',
  potentialAction: {
    '@type': 'SearchAction',
    target: { '@type': 'EntryPoint', urlTemplate: `${SITE_URL}/en/search?q={search_term_string}` },
    'query-input': 'required name=search_term_string',
  },
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const messages = await getMessages()
  const isRTL = RTL_LOCALES.includes(locale as any)

  return (
    <html
      suppressHydrationWarning
      lang={locale}
      dir={isRTL ? 'rtl' : 'ltr'}
      className={`${cairo.variable} ${cinzel.variable} ${notoJP.variable}`}
    >
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }} />
        <script dangerouslySetInnerHTML={{ __html: `if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}))` }} />
        {/* Second Impact verification tag uses a non-standard "value" attribute */}
        {React.createElement('meta', { name: 'impact-site-verification', value: 'c785a95c-8a0f-4576-bd05-922532bfd08e' })}
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4272698055490735"
          crossOrigin="anonymous"
        />
      </head>
      <body className="bg-gray-950 text-gray-100 antialiased min-h-screen flex flex-col font-sans">
        {/* Skip to main content — accessibility */}
        <a href="#main-content" className="skip-nav">
          {isRTL ? 'انتقل إلى المحتوى الرئيسي' : 'Skip to main content'}
        </a>
        <NextIntlClientProvider messages={messages}>
          <PageTransition>{children}</PageTransition>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
