import { pick } from '@/lib/pick'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getMovieList } from '@/lib/supabase'
import { getMoviesBySlugs } from '@/lib/movies'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import PageHead from '@/components/PageHead'
import MovieCard from '@/components/MovieCard'
import type { Metadata } from 'next'
import { SITE_URL } from '@/lib/site'
import { setRequestLocale } from 'next-intl/server'

interface Props { params: Promise<{ locale: string; id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, id } = await params
  setRequestLocale(locale)
  const list = await getMovieList(id)
  if (!list) return { title: 'List Not Found' }
  return {
    title: `${list.name} | CineReview`,
    description: list.description || `A curated list of ${list.slugs.length} films`,
    robots: { index: false, follow: true },
    openGraph: {
      title: list.name,
      description: list.description || `${list.slugs.length} curated films`,
      type: 'website',
    },
  }
}

export default async function ListViewPage({ params }: Props) {
  const { locale, id } = await params
  setRequestLocale(locale)
  const list = await getMovieList(id)
  if (!list) notFound()

  const movies = await getMoviesBySlugs(list.slugs)
  const shareUrl = `${SITE_URL}/${locale}/list/${id}`

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: list.name,
    description: list.description,
    numberOfItems: movies.length,
    itemListElement: movies.map((m, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'Movie',
        name: m!.title,
        url: `${SITE_URL}/${locale}/movies/${m!.slug}`,
      },
    })),
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Header locale={locale} />
      <main id="main-content" className="flex-1">
        <PageHead title={list.name} sub={<>{list.description && <>{list.description}<br /></>}{movies.length} {pick(locale, 'فيلم', 'films', 'películas')}</>}>
          <div className="flex flex-wrap gap-2">
            <a href={`https://wa.me/?text=${encodeURIComponent(list.name + ' ' + shareUrl)}`} target="_blank" rel="noopener noreferrer" className="btn-yellow">{pick(locale, 'أرسلها على واتساب', 'Send on WhatsApp', 'Enviar por WhatsApp')}</a>
            <a href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(list.name)}`} target="_blank" rel="noopener noreferrer" className="btn-ghost">X</a>
          </div>
        </PageHead>
        <div className="mx-auto max-w-7xl px-4">
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">{movies.map((m) => m && <MovieCard key={m.slug} movie={m} locale={locale} />)}</div>
          <Link href={`/${locale}/list/create`} className="btn-ghost mt-12">{pick(locale, 'أنشئ قائمتك', 'Create your own list', 'Crea tu lista')}</Link>
        </div>
      </main>
      <Footer locale={locale} />
    </>
  )
}
