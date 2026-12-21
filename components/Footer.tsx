'use client'

import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { pick } from '@/lib/pick'
import { GENRE_KEYS } from '@/lib/types'
import NewsletterForm from './NewsletterForm'

export default function Footer({ locale }: { locale: string }) {
  const t = useTranslations('footer')
  const ts = useTranslations('site')
  const tn = useTranslations('nav')
  const tg = useTranslations('genres')
  const base = `/${locale}`
  const cols = [
    { title: tn('genres'), wide: true, links: GENRE_KEYS.map((g) => [`${base}/genre/${g}`, tg(g)]) },
    { title: ts('name'), links: [[`${base}/movies`, tn('movies')], [`${base}/actors`, tn('actors')], [`${base}/directors`, tn('directors')], [`${base}/top-rated`, tn('topRated')], [`${base}/blog`, tn('blog')], [`${base}/about`, pick(locale, 'من نحن', 'About', 'Quiénes somos')], [`${base}/privacy`, pick(locale, 'الخصوصية', 'Privacy', 'Privacidad')]] },
  ]
  return (
    <footer className="mt-24 bg-velvet-deep text-[#F3D9D6]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-[1.4fr_2fr_1fr]">
        <div>
          <p className="font-display text-4xl text-white">{ts('name')}</p>
          <p className="mt-1">{ts('tagline')}</p>
          {process.env.NEXT_PUBLIC_NEWSLETTER === '1' && <div className="mt-6"><NewsletterForm locale={locale} /></div>}
        </div>
        {cols.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <h2 className="font-bold text-white">{c.title}</h2>
            <ul className={`mt-1 ${c.wide ? 'grid grid-cols-2 sm:grid-cols-3' : 'grid grid-cols-2 md:block'}`}>{c.links.map(([href, label]) => <li key={href}><Link href={href} className="flex min-h-11 items-center underline-offset-4 hover:text-white hover:underline">{label}</Link></li>)}</ul>
          </nav>
        ))}
      </div>
      <div className="mx-auto max-w-7xl px-4 pb-10 text-sm"><p>{t('disclaimer')}</p><p>© {new Date().getFullYear()} {ts('name')} · {t('rights')}</p></div>
    </footer>
  )
}
