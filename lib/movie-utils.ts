// Pure helpers for movie data. Safe to import from client components:
// this file must never import the movie catalog itself.
import type { Movie } from './types'

const DESCRIPTION_KEYS: Record<string, keyof Movie> = {
  ar: 'description_ar',
  en: 'description_en',
  fr: 'description_fr',
  es: 'description_es',
  tr: 'description_tr',
  de: 'description_de',
  ja: 'description_ja',
  pt: 'description_pt',
}

/** Localized description, falling back to English. Empty for listing cards. */
export function getMovieDescription(movie: Movie, locale: string): string {
  const key = DESCRIPTION_KEYS[locale] || 'description_en'
  return ((movie[key] as string) || movie.description_en || '') as string
}

export function slugifyName(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

// Maps language filter keys to the various values used in movie data
const LANG_PATTERNS: Record<string, string[]> = {
  en: ['EN', 'English'],
  ja: ['JA', 'Japanese'],
  ko: ['KO', 'Korean'],
  ar: ['AR', 'Arabic'],
  fr: ['FR', 'French'],
  it: ['IT', 'Italian'],
  tr: ['TR', 'Turkish'],
  hi: ['HI', 'Hindi'],
  ru: ['RU', 'Russian'],
}

export interface MovieQuery {
  genre?: string
  featured?: boolean
  search?: string
  limit?: number
  sort?: 'rating' | 'year' | 'recent'
  decade?: string
  minRating?: number
  language?: string
}

/**
 * Filter + sort a list of movies. `movies` must be in catalog order
 * (oldest addition first) for sort: 'recent' to work.
 */
export function queryMovies(source: Movie[], opts?: MovieQuery): Movie[] {
  let movies = [...source]

  if (opts?.featured) {
    movies = movies.filter((m) => m.is_featured)
  }
  if (opts?.genre && opts.genre !== 'all') {
    movies = movies.filter((m) => m.genres.includes(opts.genre as any))
  }
  if (opts?.decade && opts.decade !== 'all') {
    const start = parseInt(opts.decade)
    movies = movies.filter((m) => m.year >= start && m.year < start + 10)
  }
  if (opts?.minRating) {
    movies = movies.filter((m) => m.rating_overall >= opts.minRating!)
  }
  if (opts?.language && opts.language !== 'all') {
    const patterns = LANG_PATTERNS[opts.language] ?? [opts.language]
    movies = movies.filter((m) => patterns.some((p) => (m.language || '').startsWith(p)))
  }
  if (opts?.search) {
    const q = opts.search.toLowerCase()
    movies = movies.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        (m.title_ar || '').includes(opts.search!) ||
        (m.director || '').toLowerCase().includes(q) ||
        (m.tags || []).some((t) => t.includes(q))
    )
  }

  if (opts?.sort === 'year') {
    movies.sort((a, b) => b.year - a.year)
  } else if (opts?.sort === 'recent') {
    // Newest additions are last in catalog order
    movies.reverse()
  } else {
    movies.sort((a, b) => b.rating_overall - a.rating_overall)
  }

  if (opts?.limit) {
    movies = movies.slice(0, opts.limit)
  }

  return movies
}
