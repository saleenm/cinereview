'use client'

import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { ChevronDown, Clapperboard, House, Menu, Search, UsersRound, X } from 'lucide-react'
import { pick } from '@/lib/pick'
import { LOCALES, LOCALE_NAMES } from '@/lib/types'
import SearchDialog, { openSearch } from './SearchDialog'
import UserMenu from './UserMenu'

const STAR = 'm19 6 3.2 6.9 7.5.9-5.5 5.2 1.4 7.4L19 22.8l-6.6 3.6 1.4-7.4-5.5-5.2 7.5-.9Z'

/**
 * A film frame with sprocket holes and a star, built as a small 3D object:
 * the frame has thickness, the star stands out in front of it. It flips in on
 * load, sways slowly, and spins once like a reel under the pointer.
 */
export function Logo() {
  return (
    <span className="logo3d" aria-hidden>
      <span className="logo3d-body">
        {/* Depth of the frame: layers stacked behind the face */}
        {[1, 2, 3, 4, 5, 6, 7].map((z) => <span key={z} className="logo3d-edge" style={{ transform: `translateZ(${-z}px)` }} />)}
        <svg className="logo3d-face" width="38" height="34" viewBox="0 0 38 34">
          <defs>
            <linearGradient id="logo-velvet" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#C8182A" /><stop offset="1" stopColor="#7E0D19" /></linearGradient>
          </defs>
          <rect width="38" height="34" rx="6" fill="url(#logo-velvet)" />
          {[5, 13, 21].map((y) => <g key={y} fill="#130D0E"><rect x="3" y={y} width="4" height="5" rx="1" /><rect x="31" y={y} width="4" height="5" rx="1" /></g>)}
          <path d={STAR} fill="#000" opacity=".35" />
        </svg>
        <svg className="logo3d-star" width="38" height="34" viewBox="0 0 38 34">
          <defs>
            <linearGradient id="logo-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE08A" /><stop offset=".55" stopColor="#FFC93C" /><stop offset="1" stopColor="#D99A12" /></linearGradient>
          </defs>
          <path d={STAR} fill="url(#logo-gold)" />
        </svg>
        <span className="logo3d-glint" />
      </span>
    </span>
  )
}

export default function Header({ locale }: { locale: string }) {
  const t = useTranslations('nav')
  const ts = useTranslations('site')
  const pathname = usePathname()
  const sheet = useRef<HTMLDialogElement>(null)
  const more = useRef<HTMLDetailsElement>(null)
  const base = `/${locale}`
  const on = (p: string) => pathname === p || (p !== base && pathname.startsWith(p))
  const main = [
    [`${base}/movies`, t('movies')], [`${base}/top-rated`, t('topRated')], [`${base}/actors`, t('actors')], [`${base}/directors`, t('directors')], [`${base}/blog`, t('blog')],
  ]
  const rest = [
    [`${base}/genre/all`, t('genres')], [`${base}/new`, t('newMovies')], [`${base}/streaming`, t('streaming')], [`${base}/movie-of-day`, t('movieOfDay')],
    [`${base}/compare`, t('compare')], [`${base}/map`, t('worldMap')], [`${base}/watchlist`, t('watchlist')], [`${base}/list/create`, t('myList')],
  ]
  const swap = (l: string) => pathname.replace(base, `/${l}`)

  useEffect(() => {
    const away = (e: Event) => { if (more.current?.open && !more.current.contains(e.target as Node)) more.current.open = false }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape' && more.current) more.current.open = false }
    addEventListener('pointerdown', away); addEventListener('keydown', esc)
    return () => { removeEventListener('pointerdown', away); removeEventListener('keydown', esc) }
  }, [])

  const Lang = () => <>{LOCALES.filter((l) => l !== locale).map((l) => <a key={l} href={swap(l)} lang={l} hrefLang={l} className="grid min-h-11 place-items-center px-2 text-sm font-semibold text-gray-300 hover:text-white">{LOCALE_NAMES[l]}</a>)}</>
  const tab = (href: string, label: string, Icon: typeof House) => <Link href={href} aria-current={on(href) ? 'page' : undefined} className="tab"><span><Icon size={21} aria-hidden /></span>{label}</Link>

  return (
    <>
      <header className="sticky top-0 z-50 bg-void" style={{ viewTransitionName: 'site-header' }}>
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4">
          <Link href={base} className="logo-link flex min-h-11 items-center gap-2.5 font-display text-2xl"><Logo /><span className="logo-word">{ts('name')}</span></Link>
          <nav aria-label={pick(locale, 'التنقل الرئيسي', 'Main navigation', 'Navegación principal')} className="ms-6 hidden items-center lg:flex">
            {main.map(([href, label]) => <Link key={href} href={href} aria-current={on(href) ? 'page' : undefined} className="nav-link">{label}</Link>)}
            <details ref={more} className="group relative">
              <summary className="nav-link !flex list-none items-center gap-1.5 [&::-webkit-details-marker]:hidden">{pick(locale, 'المزيد', 'More', 'Más')}<ChevronDown size={16} className="transition-transform group-open:rotate-180" aria-hidden /></summary>
              <div className="absolute start-0 top-full z-50 grid w-80 grid-cols-2 gap-1 rounded-xl bg-gray-800 p-2 shadow-2xl">
                {rest.map(([href, label]) => <Link key={href} href={href} onClick={() => { if (more.current) more.current.open = false }} className="flex min-h-11 items-center rounded-lg px-3 font-semibold hover:bg-gray-700">{label}</Link>)}
              </div>
            </details>
          </nav>
          <div className="ms-auto hidden items-center gap-1 lg:flex">
            <button onClick={openSearch} className="flex min-h-11 items-center gap-2.5 rounded-lg bg-gray-800 px-4 text-sm font-semibold hover:bg-gray-700"><Search size={17} aria-hidden />{pick(locale, 'بحث', 'Search', 'Buscar')}</button>
            <Lang />
            <UserMenu locale={locale} />
          </div>
          <div className="ms-auto lg:hidden"><UserMenu locale={locale} /></div>
        </div>
      </header>
      <nav aria-label={pick(locale, 'التنقل السريع', 'Quick navigation', 'Navegación rápida')} className="tabbar">
        {tab(base, t('home'), House)}
        {tab(`${base}/movies`, t('movies'), Clapperboard)}
        <button onClick={openSearch} className="tab"><span><Search size={21} aria-hidden /></span>{pick(locale, 'بحث', 'Search', 'Buscar')}</button>
        {tab(`${base}/actors`, t('actors'), UsersRound)}
        <button onClick={() => sheet.current?.showModal()} className="tab"><span><Menu size={21} aria-hidden /></span>{pick(locale, 'المزيد', 'More', 'Más')}</button>
      </nav>
      <dialog ref={sheet} className="dlg dlg-sheet lg:hidden" aria-label={pick(locale, 'كل الأقسام', 'All sections', 'Todas las secciones')} onClick={(e) => { if (e.target === sheet.current || (e.target as HTMLElement).closest('a')) sheet.current?.close() }}>
        <div className="p-4">
          <div className="flex items-center justify-between"><p className="font-display text-2xl">{pick(locale, 'كل الأقسام', 'All sections', 'Secciones')}</p><button onClick={() => sheet.current?.close()} aria-label={pick(locale, 'إغلاق', 'Close', 'Cerrar')} className="grid size-11 place-items-center"><X size={22} /></button></div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {[...main.slice(1, 2), ...main.slice(3), ...rest].map(([href, label]) => <Link key={href} href={href} aria-current={on(href) ? 'page' : undefined} className="flex min-h-12 items-center rounded-lg bg-gray-800 px-4 font-semibold aria-[current]:bg-velvet">{label}</Link>)}
          </div>
          <div className="mt-3 flex gap-2 border-t border-gray-700 pt-2"><Lang /></div>
        </div>
      </dialog>
      <SearchDialog locale={locale} />
    </>
  )
}
