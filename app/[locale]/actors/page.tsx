import { pick } from '@/lib/pick'
import { Metadata } from 'next'
import Link from 'next/link'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { getAllActors, MIN_ACTOR_FILMS } from '@/lib/movies'
import { filmCount } from '@/lib/movie-utils'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import PageHead from '@/components/PageHead'
import PeopleList from '@/components/PeopleList'
import AdUnit from '@/components/AdUnit'
import BreadcrumbJsonLd from '@/components/BreadcrumbJsonLd'
import { personName } from '@/lib/people-ar'
import { LOCALES } from '@/lib/types'
import { SITE_URL, localizedAlternates } from '@/lib/site'

interface Props { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  setRequestLocale(locale)
  const title = pick(locale, 'قائمة الممثلين وأفلامهم', 'Actors and Their Movies', 'Actores y sus películas')
  return { title, description: SUBTITLE[locale] || SUBTITLE.en, alternates: localizedAlternates(locale, '/actors') }
}

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

const TITLE: Record<string, string> = {
  ar: 'الممثلون', en: 'Actors', es: 'Actores',
}
const SUBTITLE: Record<string, string> = {
  ar: 'استكشف مسيرة أبرز النجوم السينمائيين',
  en: 'Explore the careers of cinema\'s finest performers',
  es: 'Explora las carreras de los mejores actores',
}

export default async function ActorsPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const actors = (await getAllActors())
  const sorted = actors.filter((a) => a.movies.length >= MIN_ACTOR_FILMS)
  const title = TITLE[locale] || 'Actors'

  return (
    <>
      <BreadcrumbJsonLd crumbs={[
        { name: pick(locale, 'الرئيسية', 'Home', 'Inicio'), url: `${SITE_URL}/${locale}` },
        { name: title, url: `${SITE_URL}/${locale}/actors` },
      ]} />
      <Header locale={locale} />
      <main id="main-content" className="flex-1">
        <PageHead title={title} sub={SUBTITLE[locale] || SUBTITLE.en} />

        <div className="mx-auto max-w-7xl px-4">
          <PeopleList people={sorted.slice(0, 120)} locale={locale} base="actor" count={(n) => filmCount(n, locale)} />
          <ul className="mt-10 columns-2 gap-6 sm:columns-3 lg:columns-4">
            {sorted.slice(120).map((actor) => (
              <li key={actor.slug} className="py-2">
                <Link href={`/${locale}/actor/${actor.slug}`} prefetch={false} className="text-gray-400 transition-colors hover:text-marquee">
                  {personName(actor.name, locale)} <span className="text-gray-600">({actor.movies.length})</span>
                </Link>
              </li>
            ))}
          </ul>
          <AdUnit slot="9876543210" format="horizontal" className="mt-8 rounded-xl overflow-hidden" />
        </div>
      </main>
      <Footer locale={locale} />
    </>
  )
}
