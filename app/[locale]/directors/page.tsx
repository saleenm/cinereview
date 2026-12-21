import { pick } from '@/lib/pick'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import Link from 'next/link'
import Image from 'next/image'
import { Metadata } from 'next'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import PageHead from '@/components/PageHead'
import PeopleList from '@/components/PeopleList'
import AdUnit from '@/components/AdUnit'
import { getAllDirectors, MIN_DIRECTOR_FILMS } from '@/lib/movies'
import { LOCALES } from '@/lib/types'
import { SITE_URL } from '@/lib/site'

const BASE = SITE_URL
const LANGS = ['ar', 'en', 'es']

interface Props { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('directorPage')
  const title = t('directorsTitle')
  const description = t('directorsSubtitle')
  return {
    title,
    description,
    alternates: {
      canonical: `${BASE}/${locale}/directors`,
      languages: Object.fromEntries(LANGS.map((l) => [l, `${BASE}/${l}/directors`])),
    },
    openGraph: { title, description, url: `${BASE}/${locale}/directors`, siteName: 'CineReview' },
  }
}

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

export default async function DirectorsPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('directorPage')
  const isRTL = locale === 'ar'
  const directors = (await getAllDirectors())
  const sorted = directors.filter((d) => d.movies.length >= MIN_DIRECTOR_FILMS).sort((a, b) => b.movies.length - a.movies.length)

  return (
    <>
      <Header locale={locale} />
      <main id="main-content" className="flex-1">
        <PageHead title={t('directorsTitle')} sub={t('directorsSubtitle')} />

        <div className="mx-auto max-w-7xl px-4">
          <PeopleList people={sorted.slice(0, 240).map((d) => ({ ...d, name: isRTL ? d.name_ar : d.name }))} locale={locale} base="director" count={(n) => `${n} ${t('films')}`} />
        </div>
        <AdUnit slot="7654321098" format="horizontal" className="mt-8 rounded-xl overflow-hidden" />
      </main>
      <Footer locale={locale} />
    </>
  )
}
