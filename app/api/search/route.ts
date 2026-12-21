import { NextRequest, NextResponse } from 'next/server'
import { getMovies } from '@/lib/movies'
import { personName } from '@/lib/people-ar'

// Arabic is typed without diacritics and with loose hamza, so both sides are reduced to the same form
const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u0655\u0670\u0640]/g, '')
  .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')

export async function GET(req: NextRequest) {
  const q = fold(req.nextUrl.searchParams.get('q')?.trim() || '')
  const genre = req.nextUrl.searchParams.get('genre')?.toLowerCase().trim() || ''
  const limit = Math.min(200, parseInt(req.nextUrl.searchParams.get('limit') || '8'))

  let movies = (await getMovies())

  // Filter by genre
  if (genre) {
    movies = movies.filter(m => (m.genres as string[]).includes(genre))
  }

  // Filter by query
  if (q.length >= 2) {
    const hit = (v?: string | null) => !!v && fold(v).includes(q)
    // Titles first, starting with exact ones, then people
    const rank = (m: (typeof movies)[number]) => [m.title, m.title_ar].some((v) => v && fold(v) === q) ? 0 : hit(m.title) || hit(m.title_ar) ? 1 : 2
    movies = movies
      .filter((m) => hit(m.title) || hit(m.title_ar) || hit(m.director) || hit(m.director_ar) || m.cast.some(hit) || m.cast.some((c) => hit(personName(c, 'ar'))))
      .map((m) => ({ m, r: rank(m) })).sort((a, b) => a.r - b.r || b.m.rating_overall - a.m.rating_overall).map((x) => x.m)
  } else if (!genre) {
    // No query and no genre — return top rated
    movies = movies.sort((a, b) => b.rating_overall - a.rating_overall)
  }

  const results = movies.slice(0, limit).map((m) => ({
    slug: m.slug,
    title: m.title,
    title_ar: m.title_ar,
    year: m.year,
    director: m.director,
    director_ar: m.director_ar,
    poster_url: m.poster_url,
    rating_overall: m.rating_overall,
    imdb_rating: m.imdb_rating,
    genres: m.genres,
    language: m.language,
    duration: m.duration,
  }))

  return NextResponse.json({ results, total: results.length })
}
