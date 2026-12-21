import { pick } from '@/lib/pick'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import VPNBanner from '@/components/VPNBanner'
import AdUnit from '@/components/AdUnit'
import { STREAMING_PLATFORMS, } from '@/lib/affiliates'
import { LOCALES } from '@/lib/types'
import type { Metadata } from 'next'
import Link from 'next/link'
import { SITE_URL, localizedAlternates } from '@/lib/site'
import { setRequestLocale } from 'next-intl/server'

interface Props { params: Promise<{ locale: string }> }

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

const META: Record<string, { title: string; description: string }> = {
  ar: { title: 'شاهد الأفلام — المنصات والخدمات', description: 'دليل شامل لمنصات مشاهدة الأفلام — Netflix وAmazon Prime وشاهد وأكثر' },
  en: { title: 'Watch Movies — Streaming Platforms', description: 'Complete guide to movie streaming platforms — Netflix, Amazon Prime, Shahid and more' },
  es: { title: 'Ver películas — Plataformas de streaming', description: 'Guía completa de plataformas de streaming' },
}

const UI: Record<string, Record<string, string>> = {
  ar: {
    hero: '📺 أين تشاهد الأفلام',
    heroSub: 'دليلك الكامل لمنصات البث — اختر المنصة المناسبة لك',
    platforms: 'منصات البث',
    platformsSub: 'اضغط على أي منصة للبحث فيها',
    vpnSection: '🔒 تشاهد وأنت مسافر؟',
    vpnSub: 'نصيحة سريعة لحماية اتصالك',
    free: 'مجاني جزئياً',
    paid: 'مدفوع',
    arabic: 'عربي',
    back: '← العودة للرئيسية',
  },
  en: {
    hero: '📺 Where to Watch Movies',
    heroSub: 'Your complete guide to streaming platforms — find the right one for you',
    platforms: 'Streaming Platforms',
    platformsSub: 'Click any platform to search for films',
    vpnSection: '🔒 Watching while you travel?',
    vpnSub: 'A quick way to protect your connection',
    free: 'Partially Free',
    paid: 'Paid',
    arabic: 'Arabic',
    back: '← Back to Home',
  },
  es: { hero: '📺 Dónde ver películas', heroSub: 'Guía completa de plataformas', platforms: 'Plataformas de streaming', platformsSub: 'Haz clic para buscar', vpnSection: '🔒 ¿Ves películas de viaje?', vpnSub: 'Una forma rápida de proteger tu conexión', free: 'Parcialmente gratis', paid: 'De pago', arabic: 'Árabe', back: '← Volver' },
}

const PLATFORM_EXTRAS: Record<string, { badge?: string; type: string; highlight?: boolean }> = {
  justwatch: { type: 'free', badge: '🔍', highlight: false },
  netflix:   { type: 'paid', highlight: true },
  prime:     { type: 'paid', highlight: true },
  shahid:    { type: 'paid', badge: '🌟 عربي | Arabic', highlight: true },
  apple:     { type: 'paid' },
  disney:    { type: 'paid' },
  mubi:      { type: 'paid', badge: '🎬' },
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  setRequestLocale(locale)
  const m = META[locale] || META.en
  return {
    title: m.title,
    description: m.description,
    alternates: localizedAlternates(locale, '/streaming'),
  }
}

export default async function StreamingPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const ui = UI[locale] || UI.en
  const isRTL = locale === 'ar'

  return (
    <>
      <Header locale={locale} />
      <main id="main-content" className="min-h-screen pt-24 pb-20" dir={isRTL ? 'rtl' : 'ltr'}>

        {/* ── Hero ── */}
        <section className="max-w-4xl mx-auto px-4 mb-14 text-center">
          <h1 className="text-4xl md:text-5xl font-black text-white mb-4" style={{ fontFamily: 'var(--font-cinzel,Cinzel,serif)' }}>
            {ui.hero}
          </h1>
          <p className="text-gray-400 text-lg mb-6">{ui.heroSub}</p>
          <Link href={`/${locale}`} className="text-amber-400 hover:text-amber-300 text-sm transition-colors">
            {ui.back}
          </Link>
        </section>

        {/* ── Streaming Platforms ── */}
        <section className="max-w-5xl mx-auto px-4 mb-14">
          <h2 className="text-2xl font-black text-white mb-2">{ui.platforms}</h2>
          <p className="text-gray-500 text-sm mb-8">{ui.platformsSub}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {STREAMING_PLATFORMS.map((p) => {
              const extra = PLATFORM_EXTRAS[p.id] || { type: 'paid' }
              return (
                <a
                  key={p.id}
                  href={p.getUrl('movies')}
                  target="_blank"
                  rel="sponsored nofollow noopener noreferrer"
                  className={`group block rounded-2xl border p-5 transition-all duration-300 hover:scale-[1.02] hover:shadow-lg ${
                    extra.highlight
                      ? 'border-amber-500/20 bg-gray-900/80 hover:border-amber-500/40'
                      : 'border-gray-800/50 bg-gray-900/40 hover:border-gray-700'
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{p.icon}</span>
                      <div>
                        <h3 className="font-black text-white text-base">
                          {locale === 'ar' && p.name_ar ? p.name_ar : (p.name_en || p.name)}
                        </h3>
                        <p className="text-gray-500 text-xs">
                          {locale === 'ar' ? p.description_ar : p.description_en}
                        </p>
                      </div>
                    </div>
                    {extra.badge && (
                      <span className="text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded-full font-bold flex-shrink-0">
                        {extra.badge}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className={`text-xs px-2 py-1 rounded-lg font-medium ${
                      extra.type === 'free'
                        ? 'bg-green-500/10 text-green-400'
                        : 'bg-gray-800 text-gray-400'
                    }`}>
                      {extra.type === 'free' ? ui.free : ui.paid}
                    </span>
                    <svg className="w-4 h-4 text-gray-600 group-hover:text-amber-400 transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/>
                      <polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
                    </svg>
                  </div>
                </a>
              )
            })}
          </div>
        </section>

        {/* ── Ad ── */}
        <div className="max-w-4xl mx-auto px-4 mb-14">
          <AdUnit slot="5678901234" format="horizontal" className="rounded-xl overflow-hidden" />
        </div>

        {/* ── VPN Section ── */}
        <section className="max-w-4xl mx-auto px-4 mb-14">
          <div className="mb-6 text-center">
            <h2 className="text-2xl font-black text-white mb-2">{ui.vpnSection}</h2>
            <p className="text-gray-400">{ui.vpnSub}</p>
          </div>
          <VPNBanner locale={locale} variant="banner" />
        </section>

      </main>
      <Footer locale={locale} />
    </>
  )
}
