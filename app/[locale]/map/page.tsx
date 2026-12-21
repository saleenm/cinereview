import { pick } from '@/lib/pick'
import { getMovies } from '@/lib/movies'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import PageHead from '@/components/PageHead'
import Rail from '@/components/Rail'
import MovieCard from '@/components/MovieCard'
import type { Metadata } from 'next'
import { SITE_URL } from '@/lib/site'
import { setRequestLocale } from 'next-intl/server'

interface Props { params: Promise<{ locale: string }> }

const BASE = SITE_URL
const LANGS = ['ar', 'en', 'es']

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  setRequestLocale(locale)
  const title = pick(locale, 'أفلام حول العالم | CineReview', 'Movies Around the World | CineReview', 'Cine del mundo | CineReview')
  const description = pick(locale, 'اكتشف أفلاماً من كل دولة حول العالم', 'Discover films from every country around the world', 'Descubre películas de todos los países')
  return {
    title,
    description,
    alternates: {
      canonical: `${BASE}/${locale}/map`,
      languages: Object.fromEntries(LANGS.map((l) => [l, `${BASE}/${l}/map`])),
    },
    openGraph: { title, description, url: `${BASE}/${locale}/map`, siteName: 'CineReview' },
  }
}

// Normalize language → country info
const LANG_MAP: Record<string, { country: string; country_ar: string; flag: string; region: string }> = {
  english:   { country: 'USA / UK',    country_ar: 'أمريكا / بريطانيا', flag: '🇺🇸', region: 'americas' },
  french:    { country: 'France',      country_ar: 'فرنسا',             flag: '🇫🇷', region: 'europe' },
  spanish:   { country: 'Spain / LatAm', country_ar: 'إسبانيا',        flag: '🇪🇸', region: 'europe' },
  italian:   { country: 'Italy',       country_ar: 'إيطاليا',           flag: '🇮🇹', region: 'europe' },
  german:    { country: 'Germany',     country_ar: 'ألمانيا',           flag: '🇩🇪', region: 'europe' },
  japanese:  { country: 'Japan',       country_ar: 'اليابان',           flag: '🇯🇵', region: 'asia' },
  korean:    { country: 'South Korea', country_ar: 'كوريا الجنوبية',   flag: '🇰🇷', region: 'asia' },
  arabic:    { country: 'Arab World',  country_ar: 'العالم العربي',     flag: '🌍', region: 'mena' },
  hindi:     { country: 'India',       country_ar: 'الهند',             flag: '🇮🇳', region: 'asia' },
  russian:   { country: 'Russia',      country_ar: 'روسيا',             flag: '🇷🇺', region: 'europe' },
  portuguese: { country: 'Brazil / Portugal', country_ar: 'البرازيل',  flag: '🇧🇷', region: 'americas' },
  turkish:   { country: 'Turkey',      country_ar: 'تركيا',             flag: '🇹🇷', region: 'mena' },
  persian:   { country: 'Iran',        country_ar: 'إيران',             flag: '🇮🇷', region: 'mena' },
  swedish:   { country: 'Sweden',      country_ar: 'السويد',            flag: '🇸🇪', region: 'europe' },
  danish:    { country: 'Denmark',     country_ar: 'الدنمارك',          flag: '🇩🇰', region: 'europe' },
  latvian:   { country: 'Latvia',      country_ar: 'لاتفيا',            flag: '🇱🇻', region: 'europe' },
  mandarin:  { country: 'China',       country_ar: 'الصين',             flag: '🇨🇳', region: 'asia' },
}

function normalizeLang(lang: string): string {
  const l = lang.toLowerCase().split('/')[0].trim()
  if (l === 'en') return 'english'
  if (l === 'fr') return 'french'
  if (l === 'es') return 'spanish'
  if (l === 'it') return 'italian'
  if (l === 'de') return 'german'
  if (l === 'ja') return 'japanese'
  if (l === 'ko') return 'korean'
  if (l === 'ar') return 'arabic'
  if (l === 'hi') return 'hindi'
  if (l === 'ru') return 'russian'
  if (l === 'pt') return 'portuguese'
  if (l === 'tr') return 'turkish'
  if (l === 'fa') return 'persian'
  if (l === 'sv') return 'swedish'
  if (l === 'da') return 'danish'
  if (l === 'lv') return 'latvian'
  if (l === 'cn') return 'mandarin'
  return l
}

const REGIONS: Record<string, { label: string; label_ar: string }> = {
  americas: { label: 'Americas', label_ar: 'الأمريكتان' },
  europe:   { label: 'Europe',   label_ar: 'أوروبا' },
  asia:     { label: 'Asia',     label_ar: 'آسيا' },
  mena:     { label: 'MENA',     label_ar: 'الشرق الأوسط وأفريقيا' },
}

export default async function MapPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const isRTL = locale === 'ar'
  const movies = (await getMovies())

  // Group by normalized language
  const byLang: Record<string, typeof movies> = {}
  for (const m of movies) {
    const key = normalizeLang(m.language || 'english')
    if (!byLang[key]) byLang[key] = []
    byLang[key].push(m)
  }

  // Build country groups
  const groups = Object.entries(byLang)
    .map(([lang, films]) => ({
      lang,
      info: LANG_MAP[lang] || { country: lang, country_ar: lang, flag: '🌐', region: 'other' },
      films: films.sort((a, b) => b.rating_overall - a.rating_overall),
      count: films.length,
    }))
    .filter(g => g.count > 0)
    .sort((a, b) => b.count - a.count)

  // Group by region
  const byRegion: Record<string, typeof groups> = {}
  for (const g of groups) {
    const r = g.info.region
    if (!byRegion[r]) byRegion[r] = []
    byRegion[r].push(g)
  }

  return (
    <>
      <Header locale={locale} />
      <main id="main-content" className="flex-1">
        <PageHead title={pick(locale, 'أفلام حول العالم', 'Movies Around the World', 'Cine del mundo')} sub={pick(locale, `${movies.length} فيلم من ${groups.length} لغة`, `${movies.length} films in ${groups.length} languages`, `${movies.length} películas en ${groups.length} idiomas`)} />
        {Object.keys(REGIONS).flatMap((r) => byRegion[r] ?? []).map(({ lang, info, films }) => (
          <Rail key={lang} locale={locale} title={isRTL ? info.country_ar : info.country} href={films.length > 14 ? `/${locale}/movies?lang=${lang}` : undefined} more={`${pick(locale, 'الكل', 'All', 'Todas')} (${films.length})`}>
            {films.slice(0, 14).map((m) => <MovieCard key={m.slug} movie={m} locale={locale} />)}
          </Rail>
        ))}
      </main>
      <Footer locale={locale} />
    </>
  )
}
