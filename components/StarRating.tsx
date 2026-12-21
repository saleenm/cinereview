'use client'

import { useState, useEffect } from 'react'
import { useLocale } from 'next-intl'
import { Star } from 'lucide-react'
import { pick } from '@/lib/pick'

interface Props {
  movieSlug: string
}

const STORAGE_KEY = 'cinereview_ratings'

function getRatings(): Record<string, number> {
  if (typeof window === 'undefined') return {}
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') } catch { return {} }
}

export default function StarRating({ movieSlug }: Props) {
  const locale = useLocale()
  const [rating, setRating] = useState(0)
  const [hover, setHover] = useState(0)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    const ratings = getRatings()
    if (ratings[movieSlug]) setRating(ratings[movieSlug])
  }, [movieSlug])

  const handleRate = (star: number) => {
    const ratings = getRatings()
    ratings[movieSlug] = star
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ratings))
    setRating(star)
    setSaved(true)
    setTimeout(() => setSaved(false), 1500)
  }

  const active = hover || rating

  return (
    <div className="flex items-center" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button key={star} onClick={() => handleRate(star)} onMouseEnter={() => setHover(star)} aria-pressed={rating === star}
          aria-label={pick(locale, `${star} من 5 نجوم`, `Rate ${star} of 5 stars`, `${star} de 5 estrellas`)}
          className="grid size-11 place-items-center transition-transform active:scale-90">
          <Star size={28} strokeWidth={1.8} aria-hidden className={star <= active ? 'fill-marquee text-marquee' : 'text-gray-500'} />
        </button>
      ))}
      <span role="status" className="ms-2 text-sm text-gray-400">{saved && pick(locale, 'حُفظ', 'Saved', 'Guardado')}</span>
    </div>
  )
}
