'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { Search, X } from 'lucide-react'
import { GENRE_KEYS } from '@/lib/types'
import { pick } from '@/lib/pick'
import GenreIcon from './GenreIcon'

interface Hit { slug: string; title: string; title_ar: string; year: number; poster_url: string; rating_overall: number }
export const openSearch = () => dispatchEvent(new Event('open-search'))

export default function SearchDialog({ locale }: { locale: string }) {
  const tg = useTranslations('genres')
  const router = useRouter()
  const box = useRef<HTMLDialogElement>(null)
  const [q, setQ] = useState('')
  const [hits, setHits] = useState<Hit[]>([])
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'failed'>('idle')

  useEffect(() => {
    const open = () => { setQ(''); setHits([]); setState('idle'); if (!box.current?.open) box.current?.showModal() }
    const key = (e: KeyboardEvent) => {
      const typing = /INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName)
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) { e.preventDefault(); open() }
    }
    addEventListener('open-search', open); addEventListener('keydown', key)
    return () => { removeEventListener('open-search', open); removeEventListener('keydown', key) }
  }, [])

  useEffect(() => {
    if (q.trim().length < 2) { setHits([]); setState('idle'); return }
    const stop = new AbortController()
    setState('busy')
    const timer = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(q.trim())}&limit=8`, { signal: stop.signal })
        .then((r) => { if (!r.ok) throw new Error(); return r.json() })
        .then((d) => { setHits(d.results ?? d); setState('done') })
        .catch((e) => { if (e.name !== 'AbortError') setState('failed') })
    }, 220)
    return () => { clearTimeout(timer); stop.abort() }
  }, [q])

  const close = () => box.current?.close()
  return (
    <dialog ref={box} className="dlg dlg-top" aria-label={pick(locale, 'بحث', 'Search', 'Buscar')} onClick={(e) => { if (e.target === box.current) close() }}>
      <div className="p-4">
        <form className="flex items-center gap-3 rounded-xl bg-gray-800 px-4 focus-within:ring-2 focus-within:ring-marquee" onSubmit={(e) => { e.preventDefault(); if (q.trim()) { close(); router.push(`/${locale}/search?q=${encodeURIComponent(q.trim())}`) } }}>
          <Search size={20} className="shrink-0 text-gray-400" aria-hidden />
          <input autoFocus value={q} dir={q ? 'auto' : locale === 'ar' ? 'rtl' : 'ltr'} onChange={(e) => setQ(e.target.value)} aria-label={pick(locale, 'ابحث عن فيلم أو ممثل', 'Find a film or actor', 'Busca una película o actor')} placeholder={pick(locale, 'فيلم أو ممثل أو مخرج', 'Film, actor or director', 'Película, actor o director')} className="bare h-14 min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-gray-400" />
          <button type="button" onClick={close} aria-label={pick(locale, 'إغلاق', 'Close', 'Cerrar')} className="grid size-11 shrink-0 place-items-center"><X size={20} /></button>
        </form>
        <div className="mt-4 max-h-[62vh] overflow-y-auto" aria-live="polite">
          {state === 'idle' && (
            <ul className="grid grid-cols-2 gap-1 sm:grid-cols-3">
              {GENRE_KEYS.map((g) => <li key={g}><Link href={`/${locale}/genre/${g}`} onClick={close} className="flex min-h-12 items-center gap-3 rounded-lg px-3 font-semibold hover:bg-gray-800"><GenreIcon g={g} />{tg(g)}</Link></li>)}
            </ul>
          )}
          {state !== 'idle' && (
            <ul className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4">
              {hits.map((m) => (
                <li key={m.slug}><Link href={`/${locale}/movies/${m.slug}`} onClick={close} className="block">
                  <span className="poster">{m.poster_url && <Image src={m.poster_url} alt="" fill sizes="160px" className="object-cover" />}<span className="score">{m.rating_overall.toFixed(1)}</span></span>
                  <span className="mt-2 line-clamp-2 block font-bold leading-snug">{locale === 'ar' ? m.title_ar : m.title}</span><span className="text-sm text-gray-500">{m.year}</span>
                </Link></li>
              ))}
              {state === 'busy' && !hits.length && Array.from({ length: 4 }, (_, i) => <li key={i} className="poster animate-pulse" />)}
            </ul>
          )}
          {state === 'done' && !hits.length && <p className="py-12 text-center text-gray-400">{pick(locale, 'لم نجد شيئاً بهذا الاسم. جرّب الاسم بالإنجليزية.', 'Nothing found by that name. Try the original title.', 'No hay resultados. Prueba con el título original.')}</p>}
          {state === 'failed' && <p className="py-12 text-center">{pick(locale, 'تعذّر البحث الآن. تأكد من اتصالك وحاول مرة أخرى.', 'Search is not working right now. Check your connection and try again.', 'La búsqueda falló. Revisa tu conexión e inténtalo de nuevo.')}</p>}
        </div>
      </div>
    </dialog>
  )
}
