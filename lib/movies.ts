// Server-side movie data access, backed by the Supabase `movies` table.
//
// - Listing data comes from the light `card` column (no long multilingual
//   texts), loaded once per server instance and refreshed hourly.
// - Movie pages load the complete record (`data` column) by slug.
//
// Do not import this file from client components: use lib/movie-utils.ts.
import type { Movie } from './types'
import { queryMovies, slugifyName, hasLocalText, type MovieQuery } from './movie-utils'
import { personName } from './people-ar'

export { getMovieDescription } from './movie-utils'
export type { MovieQuery } from './movie-utils'

// The anon key is a public key (read-only through RLS).
const DB_URL = (
  process.env.NEXT_PUBLIC_MOVIES_DB_URL || 'https://myhshtzwdctyarmjkcwy.supabase.co'
).replace(/\/$/, '')
const DB_ANON_KEY =
  process.env.NEXT_PUBLIC_MOVIES_DB_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im15aHNodHp3ZGN0eWFybWprY3d5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc0NDU1NzQsImV4cCI6MjEwMzAyMTU3NH0.FU8_7sEyDe-nMC_7ai86TIXE-2V1bX-MDkN_K28RkeY'

// Imported films were stored with values calculated from the TMDB score (a
// Rotten Tomatoes figure, five sub-ratings and stock pros/cons). Only the TMDB
// audience score is real, so everything derived from it is dropped here.
function normalize(raw: Movie): Movie {
  const { reviews_count: _unused, ...movie } = raw as Movie & { reviews_count?: number }
  if (movie.director_ar === movie.director || !movie.director_ar) movie.director_ar = personName(movie.director, 'ar')
  // Credited under his current name, so all his films share one page
  movie.cast = (movie.cast || []).map((name) => (name === 'Ellen Page' ? 'Elliot Page' : name))
  const reviewed = movie.rotten_tomatoes != null && Math.abs(movie.rotten_tomatoes - movie.imdb_rating * 10) > 0.6
  if (reviewed) return movie
  return {
    ...movie,
    audience_score: true,
    rating_overall: movie.imdb_rating,
    rotten_tomatoes: undefined,
    pros_ar: [],
    cons_ar: [],
    pros_en: [],
    cons_en: [],
  }
}

export const MOVIES_REVALIDATE = 3600
const PAGE_SIZE = 1000

async function rest<T>(
  path: string,
  init?: { headers?: Record<string, string> }
): Promise<T> {
  // Retries transient network / 5xx failures (common when thousands of pages
  // are prerendered in parallel at build time).
  let lastError: unknown
  for (let attempt = 0; attempt < 4; attempt++) {
    if (attempt > 0) await new Promise((r) => setTimeout(r, 500 * 2 ** attempt))
    try {
      const res = await fetch(`${DB_URL}/rest/v1${path}`, {
        headers: { apikey: DB_ANON_KEY, Authorization: `Bearer ${DB_ANON_KEY}`, ...init?.headers },
        // Pages are rebuilt daily, so prerendered pages never go stale in between.
        cache: 'force-cache',
      })
      if (res.ok) return (await res.json()) as T
      lastError = new Error(`Movies DB request failed (${res.status}): ${path}`)
      if (res.status < 500 && res.status !== 429) break
    } catch (err) {
      lastError = err
    }
  }
  throw lastError
}

// ── Catalog (light records for listings) ─────────────────────────────────────

let catalogCache: { at: number; promise: Promise<Movie[]> } | null = null

async function loadCatalog(): Promise<Movie[]> {
  const movies: Movie[] = []
  for (let page = 0; ; page++) {
    // Paged so each response stays well under the 2 MB data-cache limit
    const rows = await rest<{ card: Movie }[]>(
      `/movies?select=card&status=eq.published&order=position.asc&limit=${PAGE_SIZE}&offset=${page * PAGE_SIZE}`
    )
    for (const r of rows) movies.push(normalize(r.card))
    if (rows.length < PAGE_SIZE) break
  }
  return movies
}

/** Every published movie (light fields only), oldest addition first. */
export function getCatalog(): Promise<Movie[]> {
  const now = Date.now()
  if (!catalogCache || now - catalogCache.at > MOVIES_REVALIDATE * 1000) {
    const promise = loadCatalog()
    catalogCache = { at: now, promise }
    promise.catch(() => {
      if (catalogCache?.promise === promise) catalogCache = null
    })
  }
  return catalogCache.promise
}

export async function getMovies(opts?: MovieQuery): Promise<Movie[]> {
  return queryMovies(await getCatalog(), opts)
}

export async function getAllSlugs(): Promise<string[]> {
  return (await getCatalog()).map((m) => m.slug)
}

// ── Single movie (complete record) ───────────────────────────────────────────

// During `next build` thousands of movie pages are prerendered. Loading the
// full records once in bulk (≈15 requests per build worker) is far faster and
// more reliable than one request per page.
const IS_BUILD = process.env.NEXT_PHASE === 'phase-production-build'
const FULL_PAGE_SIZE = 200
let fullDataPromise: Promise<Map<string, Movie>> | null = null

async function loadFullData(): Promise<Map<string, Movie>> {
  const bySlug = new Map<string, Movie>()
  for (let page = 0; ; page++) {
    const rows = await rest<{ data: Movie }[]>(
      `/movies?select=data&status=eq.published&order=position.asc&limit=${FULL_PAGE_SIZE}&offset=${page * FULL_PAGE_SIZE}`
    )
    for (const r of rows) bySlug.set(r.data.slug, normalize(r.data))
    if (rows.length < FULL_PAGE_SIZE) break
  }
  return bySlug
}

export async function getMovieBySlug(slug: string): Promise<Movie | undefined> {
  if (IS_BUILD) {
    fullDataPromise ??= loadFullData().catch((err) => {
      fullDataPromise = null
      throw err
    })
    return (await fullDataPromise).get(slug)
  }
  const rows = await rest<{ data: Movie }[]>(
    `/movies?select=data&slug=eq.${encodeURIComponent(slug)}&status=eq.published&limit=1`
  )
  return rows[0] ? normalize(rows[0].data) : undefined
}

/** Films whose story is available in `locale`; only these are offered to search engines. */
export async function getIndexableSlugs(locale: string): Promise<string[]> {
  if (!IS_BUILD) return getAllSlugs()
  fullDataPromise ??= loadFullData()
  return [...(await fullDataPromise).values()].filter((m) => hasLocalText(m, locale)).map((m) => m.slug)
}

export async function getMoviesBySlugs(slugs: string[]): Promise<Movie[]> {
  if (slugs.length === 0) return []
  const list = slugs.map((s) => `"${s.replace(/"/g, '')}"`).join(',')
  const rows = await rest<{ data: Movie }[]>(
    `/movies?select=data&slug=in.(${encodeURIComponent(list)})&status=eq.published`
  )
  const bySlug = new Map(rows.map((r) => [r.data.slug, normalize(r.data)]))
  return slugs.map((s) => bySlug.get(s)).filter((m): m is Movie => Boolean(m))
}

/** Complete record of today's movie (changes daily). */
export async function getMovieOfTheDay(): Promise<Movie> {
  const catalog = await getCatalog()
  const now = new Date()
  const dayOfYear = Math.floor((now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 86400000)
  const card = catalog[dayOfYear % catalog.length]
  return (await getMovieBySlug(card.slug)) ?? card
}

// ── Directors / actors / years ───────────────────────────────────────────────

export interface Director {
  slug: string
  name: string
  name_ar: string
  movies: Movie[]
}

let directorsMemo: { source: Movie[]; value: Director[] } | null = null

export async function getAllDirectors(): Promise<Director[]> {
  const catalog = await getCatalog()
  if (directorsMemo?.source === catalog) return directorsMemo.value
  const map = new Map<string, Director>()
  for (const movie of catalog) {
    const slug = slugifyName(movie.director || '')
    if (!slug) continue
    if (!map.has(slug)) {
      map.set(slug, { slug, name: movie.director, name_ar: movie.director_ar, movies: [] })
    }
    map.get(slug)!.movies.push(movie)
  }
  const value = Array.from(map.values()).sort((a, b) => b.movies.length - a.movies.length)
  directorsMemo = { source: catalog, value }
  return value
}

export async function getDirectorBySlug(slug: string): Promise<Director | undefined> {
  return (await getAllDirectors()).find((d) => d.slug === slug)
}

export async function getMoviesByYear(year: number): Promise<Movie[]> {
  return (await getCatalog())
    .filter((m) => m.year === year)
    .sort((a, b) => b.rating_overall - a.rating_overall)
}

export async function getAvailableYears(): Promise<number[]> {
  return [...new Set((await getCatalog()).map((m) => m.year))].sort((a, b) => b - a)
}

/** Pages with fewer films stay reachable but are not offered to search engines. */
export const MIN_ACTOR_FILMS = 4
export const MIN_DIRECTOR_FILMS = 2

export interface Actor {
  slug: string
  name: string
  movies: Movie[]
}

let actorsMemo: { source: Movie[]; value: Actor[] } | null = null

export async function getAllActors(): Promise<Actor[]> {
  const catalog = await getCatalog()
  if (actorsMemo?.source === catalog) return actorsMemo.value
  const map = new Map<string, Actor>()
  for (const movie of catalog) {
    for (const name of movie.cast || []) {
      if (!name) continue
      const slug = slugifyName(name)
      if (!slug) continue
      if (!map.has(slug)) {
        map.set(slug, { slug, name, movies: [] })
      }
      map.get(slug)!.movies.push(movie)
    }
  }
  const value = Array.from(map.values())
    .filter((a) => a.movies.length >= 2)
    .sort((a, b) => b.movies.length - a.movies.length)
  actorsMemo = { source: catalog, value }
  return value
}

export async function getActorBySlug(slug: string): Promise<Actor | undefined> {
  return (await getAllActors()).find((a) => a.slug === slug)
}
