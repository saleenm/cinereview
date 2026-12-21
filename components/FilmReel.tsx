'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState, ViewTransition } from 'react'
import { flushSync } from 'react-dom'
import { pick } from '@/lib/pick'

export interface ReelFilm { slug: string; title: string; original: string; year: number; director: string; score: number; line: string; poster: string; backdrop: string }

/** Home hero: swipe the posters, and the film in the middle takes the whole stage. */
export default function FilmReel({ films, locale, heading }: { films: ReelFilm[]; locale: string; heading: string }) {
  const list = useRef<HTMLUListElement>(null)
  const middle = Math.floor(films.length / 2)
  const [at, setAt] = useState(middle)
  const [leaving, setLeaving] = useState('')
  const film = films[at]

  useEffect(() => {
    const root = list.current
    if (!root) return
    // Open in the middle, so there are posters on both sides
    const first = root.children[middle] as HTMLElement
    root.scrollLeft = first.offsetLeft - (root.clientWidth - first.offsetWidth) / 2
    // An item is "on stage" when it crosses the middle line of the strip
    const io = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) setAt(Number((e.target as HTMLElement).dataset.i)) }, { root, rootMargin: '0px -49.5% 0px -49.5%' })
    root.querySelectorAll('li').forEach((li) => io.observe(li))
    return () => io.disconnect()
  }, [middle])

  const show = (i: number) => list.current?.children[(i + films.length) % films.length]?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })

  return (
    <section className="relative isolate overflow-hidden" aria-roledescription="carousel" aria-label={heading}>
      <div aria-hidden className="absolute inset-0 -z-10 bg-velvet-deep">
        <Image key={film.slug} src={film.backdrop} alt="" fill priority={at === middle} sizes="100vw" className="still" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(19_13_14/.45),rgb(19_13_14/.35)_35%,#130D0E_96%)]" />
      </div>
      <div className="mx-auto max-w-7xl px-4 pt-7 text-center md:pt-12">
        <h1 className="text-base font-bold md:text-lg">{heading}</h1>
        <div key={film.slug} className="credit mx-auto mt-6 flex min-h-[12.5rem] max-w-4xl flex-col items-center justify-end md:min-h-[17rem]" aria-live="polite">
          <p className="font-display text-[clamp(3rem,13vw,6rem)] text-white [text-shadow:0_4px_30px_rgb(0_0_0/.6)]">{film.title}</p>
          <p className="mt-2 font-semibold"><span className="text-marquee">{film.score.toFixed(1)}</span> · {film.year} · {film.director}</p>
          <p className="mt-2 line-clamp-2 max-w-xl text-gray-300">{film.line}</p>
        </div>
      </div>
      <ul ref={list} dir="ltr" className="reel relative pb-8 pt-6" tabIndex={0} onKeyDown={(e) => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
        if (d) { e.preventDefault(); show(at + d) }
      }}>
        {films.map((f, i) => (
          <li key={f.slug} data-i={i}>
            <Link href={`/${locale}/movies/${f.slug}`} tabIndex={i === at ? 0 : -1} aria-label={f.title}
              onClick={(e) => { if (i !== at) { e.preventDefault(); show(i) } else if (!e.metaKey && !e.ctrlKey) flushSync(() => setLeaving(f.slug)) }}>
              <ViewTransition name={leaving === f.slug ? `poster-${f.slug}` : undefined} share="poster-move" default="none">
                <span className="reel-card relative"><Image src={f.poster} alt="" fill sizes="250px" className="object-cover" priority={Math.abs(i - middle) < 2} /></span>
              </ViewTransition>
            </Link>
          </li>
        ))}
      </ul>
      <div className="flex justify-center pb-4"><Link href={`/${locale}/movies/${film.slug}`} className="btn-yellow min-w-56">{pick(locale, 'القصة والأبطال وأين تشاهده', 'Story, cast and where to watch', 'Historia, reparto y dónde verla')}</Link></div>
    </section>
  )
}
