'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useState, ViewTransition } from 'react'
import { flushSync } from 'react-dom'
import type { Movie } from '@/lib/types'

type CardMovie = Pick<Movie, 'slug' | 'title' | 'title_ar' | 'year' | 'poster_url' | 'rating_overall'>

/** Poster, title, year. The score sits on the poster corner like a price sticker. */
export default function MovieCard({ movie, locale }: { movie: CardMovie; locale: string; variant?: string }) {
  const [failed, setFailed] = useState(!movie.poster_url)
  const [leaving, setLeaving] = useState(false)
  const title = locale === 'ar' ? movie.title_ar || movie.title : movie.title
  return (
    // The same film can appear twice on a page, so only the tapped poster takes the shared name
    <Link href={`/${locale}/movies/${movie.slug}`} onClick={(e) => { if (!e.metaKey && !e.ctrlKey) flushSync(() => setLeaving(true)) }} className="group block min-w-0">
      <ViewTransition name={leaving ? `poster-${movie.slug}` : undefined} share="poster-move" default="none">
        <span className="poster">
          {failed
            ? <span className="grid h-full place-items-center p-3 text-center font-display text-2xl text-gray-400">{title}</span>
            : <Image src={movie.poster_url} alt="" fill sizes="(max-width: 640px) 45vw, 190px" className="object-cover" onError={() => setFailed(true)} unoptimized={movie.poster_url.includes('wikimedia') || movie.poster_url.includes('imgur')} />}
          <span className="score">{movie.rating_overall.toFixed(1)}</span>
        </span>
      </ViewTransition>
      <span className="mt-2 line-clamp-2 block font-bold leading-snug group-hover:text-marquee">{title}</span>
      <span className="block text-sm text-gray-500">{movie.year}</span>
    </Link>
  )
}
