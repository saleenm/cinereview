import { pick } from '@/lib/pick'
import { notFound } from 'next/navigation'
import { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { getAllBlogPosts, getPostBySlug, getPostData } from '@/lib/blog'
import { getMovieBySlug } from '@/lib/movies'
import { LOCALES } from '@/lib/types'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import AdUnit from '@/components/AdUnit'
import BlogImage from '@/components/BlogImage'
import NewsletterForm from '@/components/NewsletterForm'
import { SITE_URL } from '@/lib/site'

interface Props { params: Promise<{ locale: string; slug: string }> }

// Pre-render ar + en only. Other locales have duplicate English content
// (the auto-blog agent only writes ar + en); canonical points to en for non-ar locales.
export async function generateStaticParams() {
  const allPosts = (await getAllBlogPosts())
  return ['ar', 'en'].flatMap((locale) =>
    allPosts.map((p) => ({ locale, slug: p.slug }))
  )
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const post = (await getPostBySlug(slug))
  if (!post) return {}
  const d = getPostData(post, locale)
  const BASE = SITE_URL
  // For non-ar/en locales the content is English — canonical points to /en/ to prevent duplicate indexing.
  // Also noindex auto-generated thin-content posts (genre lists, director lists).
  const canonicalLocale = locale === 'ar' ? 'ar' : 'en'
  const isNonPrimaryLocale = locale !== 'ar' && locale !== 'en'
  const shouldNoindex = isNonPrimaryLocale || post.noindex === true
  return {
    title: d.title,
    description: d.description,
    ...(shouldNoindex ? { robots: { index: false, follow: true } } : {}),
    alternates: {
      canonical: `${BASE}/${canonicalLocale}/blog/${slug}`,
      languages: {
        ar: `${BASE}/ar/blog/${slug}`,
        en: `${BASE}/en/blog/${slug}`,
        'x-default': `${BASE}/ar/blog/${slug}`,
      },
    },
    openGraph: {
      title: d.title,
      description: d.description,
      images: [{ url: post.image, width: 1280, height: 720, alt: d.title }],
      type: 'article',
      publishedTime: post.date,
      siteName: 'CineReview',
    },
    twitter: {
      card: 'summary_large_image',
      title: d.title,
      description: d.description,
      images: [post.image],
    },
  }
}

function formatDate(dateStr: string, locale: string) {
  return new Date(dateStr).toLocaleDateString(locale === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : locale, {
    day: 'numeric', month: 'long', year: 'numeric',
  })
}

/** Very lightweight markdown renderer — handles ##, **bold**, >, * lists */
function renderMarkdown(md: string): string {
  return md
    .split('\n')
    .map((line) => {
      if (line.startsWith('### ')) return `<h3 class="text-lg font-black text-white mt-6 mb-2">${line.slice(4)}</h3>`
      if (line.startsWith('## ')) return `<h2 class="text-xl font-black text-amber-400 mt-8 mb-3">${line.slice(3)}</h2>`
      if (line.startsWith('# ')) return `<h1 class="text-2xl font-black text-white mt-6 mb-3">${line.slice(2)}</h1>`
      if (line.startsWith('> ')) return `<blockquote class="border-s-4 border-amber-500 ps-4 my-4 text-gray-300 italic">${line.slice(2)}</blockquote>`
      if (line.match(/^\d+\.\s/)) return `<li class="list-decimal ms-5 text-gray-300 my-1">${line.replace(/^\d+\.\s/, '')}</li>`
      if (line.startsWith('- ') || line.startsWith('* ')) return `<li class="list-disc ms-5 text-gray-300 my-1">${line.slice(2)}</li>`
      if (line.trim() === '') return '<div class="my-3"></div>'
      // inline bold
      const processed = line.replace(/\*\*([^*]+)\*\*/g, '<strong class="text-white font-bold">$1</strong>')
      return `<p class="text-gray-400 leading-relaxed my-2">${processed}</p>`
    })
    .join('\n')
}

function ArticleJsonLd({ post, d, locale, slug }: { post: NonNullable<Awaited<ReturnType<typeof getPostBySlug>>>; d: { title: string; description: string }; locale: string; slug: string }) {
  const BASE = SITE_URL
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: d.title,
    description: d.description,
    image: post.image,
    datePublished: post.date,
    dateModified: post.date,
    author: { '@type': 'Organization', name: 'CineReview', url: BASE },
    publisher: { '@type': 'Organization', name: 'CineReview', url: BASE, logo: { '@type': 'ImageObject', url: `${BASE}/icon-192.png` } },
    mainEntityOfPage: { '@type': 'WebPage', '@id': `${BASE}/${locale}/blog/${slug}` },
    inLanguage: locale,
  }
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
}

export default async function BlogPostPage({ params }: Props) {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const post = (await getPostBySlug(slug))
  if (!post) notFound()

  const t = await getTranslations('blog')
  const d = getPostData(post, locale)
  const isRTL = locale === 'ar'

  const relatedMovie = post.movieSlug ? (await getMovieBySlug(post.movieSlug)) : null

  // Other posts for "more articles"
  const morePosts = (await getAllBlogPosts()).filter((p) => p.slug !== slug).slice(0, 3)

  // Inject in-article ads every 3 paragraphs
  function injectAds(html: string): string {
    const AD_HTML = `<div class="my-6 text-center overflow-hidden rounded-xl"><ins class="adsbygoogle" style="display:block" data-ad-client="ca-pub-4272698055490735" data-ad-slot="7890123456" data-ad-format="fluid" data-ad-layout="in-article" data-full-width-responsive="true"></ins><script>(adsbygoogle = window.adsbygoogle || []).push({});</script></div>`
    const parts = html.split(/(?<=<\/p>\n)/)
    const result: string[] = []
    let pCount = 0
    for (const part of parts) {
      result.push(part)
      if (part.includes('<p ') || part.startsWith('<p>')) {
        pCount++
        if (pCount % 3 === 0) result.push(AD_HTML)
      }
    }
    return result.join('')
  }
  const htmlContent = injectAds(renderMarkdown(d.content))

  return (
    <>
      <ArticleJsonLd post={post} d={d} locale={locale} slug={slug} />
      <Header locale={locale} />
      <main id="main-content" className="flex-1">

        <div className="mx-auto max-w-7xl px-4 pt-6">
          <Link href={`/${locale}/blog`} className="inline-flex min-h-11 items-center font-semibold text-gray-400 underline-offset-4 hover:text-white hover:underline">{t('backToBlog')}</Link>
          <h1 className="max-w-4xl font-display text-[clamp(2.3rem,8vw,4.4rem)] text-white">{d.title}</h1>
          <p className="mt-3 max-w-2xl text-lg text-gray-400">{d.description}</p>
          <p className="mt-2 text-sm text-gray-500">{d.category} · {formatDate(post.date, locale)} · {post.readTime} {t('readTime')}</p>
          <div className="relative mt-6 aspect-[16/9] overflow-hidden rounded-2xl bg-gray-900 md:aspect-[21/9]"><BlogImage src={post.image} alt={d.title} className="object-cover" priority sizes="100vw" /></div>
        </div>

        <div className="mx-auto max-w-7xl px-4 pt-10">
          <div className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[minmax(0,1fr)_320px]">
            <article className="min-w-0">
              {/* Ad — before content */}
              <AdUnit slot="4567890123" format="horizontal" className="rounded-xl overflow-hidden mb-6" />

              {/* Content */}
              <div
                className="article max-w-[44rem]"
                dangerouslySetInnerHTML={{ __html: htmlContent }}
              />

              {/* Share */}
              <div className="mt-6 flex items-center gap-3">
                <span className="text-gray-500 text-sm">{t('share')}:</span>
                <a
                  href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(d.title)}&url=${encodeURIComponent(`${SITE_URL}/${locale}/blog/${slug}`)}`}
                  target="_blank" rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-sm text-gray-300 border border-gray-700 transition-colors">
                  𝕏 Twitter
                </a>
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(`${SITE_URL}/${locale}/blog/${slug}`)}`}
                  target="_blank" rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-sm text-gray-300 border border-gray-700 transition-colors">
                  Facebook
                </a>
              </div>
            </article>

            {/* ── SIDEBAR ── */}
            <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">

              {/* Sidebar Ad */}
              <AdUnit slot="1234567890" format="rectangle" className="rounded-xl overflow-hidden" />

              {/* Related Movie */}
              {relatedMovie && (
                <div className="">
                  <h3 className="mb-3 font-display text-2xl">
                    {t('relatedFilm')}
                  </h3>
                  <Link href={`/${locale}/movies/${relatedMovie.slug}`}
                    className="group flex gap-3 items-start">
                    <Image
                      src={relatedMovie.poster_url}
                      alt={isRTL ? relatedMovie.title_ar : relatedMovie.title}
                      width={60}
                      height={90}
                      className="rounded-lg object-cover flex-shrink-0"
                    />
                    <div>
                      <p className="font-bold text-white text-sm group-hover:text-amber-400 transition-colors leading-tight">
                        {isRTL ? relatedMovie.title_ar : relatedMovie.title}
                      </p>
                      <p className="text-gray-500 text-xs mt-1">{relatedMovie.year}</p>
                      <p className="text-amber-400 font-black text-sm mt-1">{relatedMovie.rating_overall}</p>
                    </div>
                  </Link>
                </div>
              )}

              {/* More Articles */}
              <div className="">
                <h3 className="mb-4 mt-8 font-display text-2xl">
                  {pick(locale, 'مقالات أخرى', 'More Articles', 'Más artículos')}
                </h3>
                <div className="space-y-4">
                  {morePosts.map((p) => {
                    const pd = getPostData(p, locale)
                    return (
                      <Link key={p.slug} href={`/${locale}/blog/${p.slug}`}
                        className="group block">
                        <div className="flex gap-3">
                          <div className="relative w-14 h-14 rounded-lg overflow-hidden flex-shrink-0 bg-gray-800">
                            <BlogImage src={p.image} alt={pd.title} />
                          </div>
                          <div>
                            <p className="text-sm text-gray-300 group-hover:text-amber-400 transition-colors font-medium line-clamp-2 leading-snug">
                              {pd.title}
                            </p>
                            <p className="text-xs text-gray-600 mt-1">{formatDate(p.date, locale)}</p>
                          </div>
                        </div>
                      </Link>
                    )
                  })}
                </div>
              </div>

              {/* Back to blog */}
              <Link href={`/${locale}/blog`}
                className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm font-semibold border border-gray-700 transition-colors">
                {t('backToBlog')}
              </Link>
            </aside>

          </div>
        </div>

        {/* Newsletter signup after article */}
        <div className="max-w-2xl mx-auto px-4 pb-12">
          <NewsletterForm locale={locale} />
        </div>

      </main>
      <Footer locale={locale} />
    </>
  )
}
