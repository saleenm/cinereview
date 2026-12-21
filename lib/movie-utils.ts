// Pure helpers for movie data. Safe to import from client components:
// this file must never import the movie catalog itself.
import type { Movie } from './types'

const DESCRIPTION_KEYS: Record<string, keyof Movie> = {
  ar: 'description_ar',
  en: 'description_en',
  es: 'description_es',
}

/** Localized description, falling back to English. Empty for listing cards. */
export function getMovieDescription(movie: Movie, locale: string): string {
  const key = DESCRIPTION_KEYS[locale] || 'description_en'
  return ((movie[key] as string) || movie.description_en || '') as string
}

/** True when the film has a story written in `locale` (not an English fallback). */
export function hasLocalText(movie: Movie, locale: string): boolean {
  if (locale === 'ar') return /[\u0600-\u06FF]/.test(movie.description_ar || '')
  if (locale === 'es') return Boolean(movie.description_es) && movie.description_es !== movie.description_en
  return Boolean(movie.description_en)
}

/** Arabic counting: فيلم واحد، فيلمان، 3 أفلام، 11 فيلماً، 100 فيلم */
export function filmCount(n: number, locale: string): string {
  if (locale === 'es') return `${n} ${n === 1 ? 'película' : 'películas'}`
  if (locale !== 'ar') return `${n} ${n === 1 ? 'film' : 'films'}`
  if (n === 1) return 'فيلم واحد'
  if (n === 2) return 'فيلمان'
  const r = n % 100
  return r >= 3 && r <= 10 ? `${n} أفلام` : r >= 11 ? `${n} فيلماً` : `${n} فيلم`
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

function displayName(type: 'region' | 'language', value: string, locale: string): string {
  if (!/^[A-Za-z]{2}$/.test(value || '')) return value
  try {
    return new Intl.DisplayNames([locale], { type }).of(type === 'region' ? value.toUpperCase() : value.toLowerCase()) || value
  } catch {
    return value
  }
}
export const countryName = (code: string, locale: string) => displayName('region', code, locale)
export const languageName = (code: string, locale: string) => displayName('language', code, locale)
