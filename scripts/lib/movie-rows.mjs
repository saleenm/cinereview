/**
 * Shared helpers for writing movies to the Supabase `movies` table.
 * Used by the one-time migration script and the daily auto-add workflow.
 *
 * Each row keeps the complete Movie object in `data` (so pages render exactly
 * the same content as before) plus a light `card` object used for listings,
 * and the typed columns from the original table design for querying/sorting.
 */

// Fields kept in the light `card` object (everything listing pages need,
// without the long multilingual descriptions / pros / cons).
export const CARD_FIELDS = [
  'id', 'slug', 'title', 'title_ar', 'year', 'director', 'director_ar', 'cast',
  'genres', 'poster_url', 'backdrop_url', 'rating_overall', 'imdb_rating',
  'rotten_tomatoes', 'duration', 'language', 'country', 'is_featured',
  'release_date', 'tags', 'reviews_count', 'awards',
]

export function toCard(movie) {
  const card = {}
  for (const k of CARD_FIELDS) if (movie[k] !== undefined) card[k] = movie[k]
  return card
}

function validDate(d) {
  return typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d)) ? d : null
}

export function toRow(movie, position) {
  return {
    legacy_id: String(movie.id),
    position,
    slug: movie.slug,
    title: movie.title,
    title_ar: movie.title_ar || null,
    original_title: movie.title,
    release_year: movie.year || null,
    release_date: validDate(movie.release_date),
    overview: movie.description_en || null,
    overview_ar: movie.description_ar || null,
    poster_url: movie.poster_url || null,
    backdrop_url: movie.backdrop_url || null,
    rating: typeof movie.rating_overall === 'number' ? movie.rating_overall : null,
    vote_count: movie.reviews_count ?? null,
    genres: movie.genres || [],
    runtime_minutes: movie.duration || null,
    director: movie.director || null,
    cast_list: movie.cast || [],
    status: 'published',
    card: toCard(movie),
    data: movie,
    updated_at: new Date().toISOString(),
  }
}

/** Minimal PostgREST client (no dependency on supabase-js in scripts). */
export function restClient(url, key) {
  if (!url || !key) throw new Error('Missing Supabase URL or key')
  const base = url.replace(/\/$/, '') + '/rest/v1'
  const headers = { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }
  async function req(path, init = {}) {
    const res = await fetch(base + path, { ...init, headers: { ...headers, ...(init.headers || {}) } })
    if (!res.ok) throw new Error(`${init.method || 'GET'} ${path} → ${res.status} ${await res.text()}`)
    const text = await res.text()
    return text ? JSON.parse(text) : null
  }
  return {
    /** Fetch every row's selected columns, paging past PostgREST's row cap. */
    async selectAll(select, order = 'position.asc') {
      const out = []
      for (let from = 0; ; from += 1000) {
        const page = await req(`/movies?select=${select}&order=${order}`, {
          headers: { Range: `${from}-${from + 999}`, 'Range-Unit': 'items' },
        })
        out.push(...page)
        if (page.length < 1000) return out
      }
    },
    async upsert(rows) {
      return req('/movies?on_conflict=slug', {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify(rows),
      })
    },
  }
}
