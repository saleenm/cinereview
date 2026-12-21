import { pick } from '@/lib/pick'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import Link from 'next/link'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import PageHead from '@/components/PageHead'
import BlogImage from '@/components/BlogImage'
import { getAllBlogPosts, getPostOfDay, getPostData } from '@/lib/blog'
import { LOCALES } from '@/lib/types'
import NewsletterForm from '@/components/NewsletterForm'
import VPNBanner from '@/components/VPNBanner'
import AdUnit from '@/components/AdUnit'
import { SITE_URL } from '@/lib/site'

interface Props { params: Promise<{ locale: string }> }

export async function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

const BASE = SITE_URL
const LANGS = ['ar', 'en', 'es']

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('blog')
  return {
    title: t('title'),
    description: t('subtitle'),
    alternates: {
      canonical: `${BASE}/${locale}/blog`,
      languages: Object.fromEntries(LANGS.map((l) => [l, `${BASE}/${l}/blog`])),
    },
    openGraph: {
      title: t('title'),
      description: t('subtitle'),
      url: `${BASE}/${locale}/blog`,
      siteName: 'CineReview',
    },
  }
}

function formatDate(dateStr: string, locale: string) {
  return new Date(dateStr).toLocaleDateString(locale === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : locale, {
    day: 'numeric', month: 'long', year: 'numeric',
  })
}

export default async function BlogPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('blog')
  const isRTL = locale === 'ar'

  const postOfDay = getPostOfDay()
  const postOfDayData = getPostData(postOfDay, locale)

  const allPosts = (await getAllBlogPosts())
  const otherPosts = allPosts.filter((p) => p.slug !== postOfDay.slug)
  const categories = [...new Set(allPosts.map((p) => getPostData(p, locale).category))]

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: pick(locale, 'ما هي مواضيع مدونة سينيريفيو؟', 'What topics does CineReview blog cover?', '¿De qué trata el blog?'),
        acceptedAnswer: {
          '@type': 'Answer',
          text: pick(locale, 'تغطي مدونة سينيريفيو: تحليل الأفلام، مراجعات نقدية، قوائم أفضل الأفلام، تاريخ السينما، المخرجين والممثلين.', 'CineReview blog covers: film analysis, critical reviews, best movie lists, cinema history, directors and actors.', 'Análisis de películas, reseñas, listas, historia del cine, directores y actores.'),
        },
      },
      {
        '@type': 'Question',
        name: pick(locale, 'كم عدد مقالات سينيريفيو؟', 'How many articles does CineReview publish?', '¿Cuántos artículos hay?'),
        acceptedAnswer: {
          '@type': 'Answer',
          text: pick(locale, `يضم سينيريفيو ${allPosts.length} مقالاً سينمائياً.`, `CineReview features ${allPosts.length} film articles.`, `Hay ${allPosts.length} artículos de cine.`),
        },
      },
      {
        '@type': 'Question',
        name: pick(locale, 'هل مدونة سينيريفيو مجانية؟', 'Is CineReview blog free?', '¿El blog es gratuito?'),
        acceptedAnswer: {
          '@type': 'Answer',
          text: pick(locale, 'نعم، جميع مقالات سينيريفيو مجانية تماماً وبدون اشتراك.', 'Yes, all CineReview articles are completely free with no subscription required.', 'Sí, todos los artículos son gratuitos y sin suscripción.'),
        },
      },
    ],
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <Header locale={locale} />
      <main id="main-content" className="flex-1">
        <PageHead title={t('title')} sub={t('subtitle')} />

        <div className="mx-auto max-w-7xl px-4">
          <Link href={`/${locale}/blog/${postOfDay.slug}`} className="group grid overflow-hidden rounded-2xl bg-velvet md:grid-cols-2">
            <span className="relative min-h-60 md:min-h-96"><BlogImage src={postOfDay.image} alt={postOfDayData.title} className="object-cover" sizes="(max-width: 768px) 100vw, 50vw" priority /></span>
            <span className="flex flex-col justify-center p-6 md:p-10">
              <span role="heading" aria-level={2} className="block font-display text-3xl text-white md:text-5xl">{postOfDayData.title}</span>
              <span className="mt-3 line-clamp-3 block">{postOfDayData.description}</span>
              <span className="mt-4 block text-sm">{postOfDayData.category} · {formatDate(postOfDay.date, locale)} · {postOfDay.readTime} {t('readTime')}</span>
            </span>
          </Link>
          <AdUnit slot="5678901234" format="horizontal" className="my-8" />
          <ul className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {otherPosts.slice(0, 24).map((post) => {
              const d = getPostData(post, locale)
              return (
                <li key={post.slug}>
                  <Link href={`/${locale}/blog/${post.slug}`} className="group block">
                    <span className="relative block aspect-video overflow-hidden rounded-xl bg-gray-800"><BlogImage src={post.image} alt="" className="object-cover" sizes="(max-width: 640px) 100vw, 33vw" /></span>
                    <span role="heading" aria-level={2} className="mt-3 line-clamp-2 block text-lg font-bold leading-snug group-hover:text-marquee">{d.title}</span>
                    <span className="mt-1 line-clamp-2 block text-gray-400">{d.description}</span>
                    <span className="mt-2 block text-sm text-gray-500">{d.category} · {formatDate(post.date, locale)} · {post.readTime} {t('readTime')}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
          <h2 className="mb-3 mt-16 font-display text-3xl">{t('allArticles')}</h2>
          <ul className="gap-10 sm:columns-2 lg:columns-3">
            {otherPosts.slice(24).map((post) => (
              <li key={post.slug} className="break-inside-avoid border-t border-gray-800"><Link href={`/${locale}/blog/${post.slug}`} prefetch={false} className="line-clamp-2 py-3 text-gray-300 hover:text-marquee">{getPostData(post, locale).title}</Link></li>
            ))}
          </ul>
        </div>

        {/* Newsletter + VPN */}
        <div className="max-w-7xl mx-auto px-4 pt-14 grid md:grid-cols-2 gap-6">
          <NewsletterForm locale={locale} />
          <VPNBanner locale={locale} variant="compact" />
        </div>

      </main>
      <Footer locale={locale} />
    </>
  )
}
