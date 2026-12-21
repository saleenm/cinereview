import { pick } from '@/lib/pick'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import Link from 'next/link'
import { Metadata } from 'next'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import PageHead from '@/components/PageHead'
import { getAvailableYears, getMovies } from '@/lib/movies'
import { LOCALES } from '@/lib/types'
import { localizedAlternates } from '@/lib/site'

interface Props { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('bestOf')
  return { title: t('yearsTitle'), description: t('subtitle'), alternates: localizedAlternates(locale, '/best-of') }
}

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

export default async function BestOfPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('bestOf')
  const years = (await getAvailableYears())
  const yearCounts = new Map<number, number>()
  for (const m of await getMovies()) yearCounts.set(m.year, (yearCounts.get(m.year) ?? 0) + 1)

  // Group by decade
  const decades = new Map<number, number[]>()
  for (const year of years) {
    const decade = Math.floor(year / 10) * 10
    if (!decades.has(decade)) decades.set(decade, [])
    decades.get(decade)!.push(year)
  }

  return (
    <>
      <Header locale={locale} />
      <main id="main-content" className="flex-1">
        <PageHead title={t('yearsTitle')} sub={t('subtitle')} />

        <div className="mx-auto max-w-7xl space-y-8 px-4">
          {Array.from(decades.entries()).sort((a, b) => b[0] - a[0]).map(([decade, decadeYears]) => (
            <div key={decade}>
              <h2 className="mb-3 font-display text-3xl">{decade}s</h2>
              <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-3">
                {decadeYears.sort((a, b) => b - a).map((year) => {
                  const count = yearCounts.get(year) ?? 0
                  return (
                    <Link
                      key={year}
                      href={`/${locale}/best-of/${year}`}
                      className="group flex flex-col items-center justify-center p-3 bg-gray-900 border border-gray-800 rounded-xl hover:border-amber-500/40 hover:bg-gray-800 transition-all"
                    >
                      <span className="text-white font-bold text-lg group-hover:text-amber-400 transition-colors">{year}</span>
                      <span className="text-xs text-gray-600">{count} {pick(locale, 'فيلم', 'films', 'películas')}</span>
                    </Link>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </main>
      <Footer locale={locale} />
    </>
  )
}
