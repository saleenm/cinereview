#!/usr/bin/env node
/**
 * One-time migration: copy every movie from the legacy static file
 * (git history: ca83256:scripts/legacy-movies.ts) into the Supabase `movies` table.
 *
 * Usage:
 *   MOVIES_DB_URL=https://<ref>.supabase.co \
 *   MOVIES_DB_SERVICE_ROLE_KEY=<service role key> \
 *   node scripts/migrate-movies-to-supabase.mjs [path/to/legacy-movies.ts]
 *
 * Safe to re-run: rows are upserted on `slug`.
 * Duplicate slugs in the source get "-<year>" (then "-2", "-3"...) appended.
 */
import fs from 'fs'
import { toRow, restClient } from './lib/movie-rows.mjs'

export function loadLegacyMovies(file) {
  const src = fs.readFileSync(file, 'utf8')
  const start = src.indexOf('export const MOVIES')
  const open = src.indexOf('[', src.indexOf('=', start))
  const close = src.indexOf('\n]\n', open)
  if (start < 0 || open < 0 || close < 0) throw new Error(`Could not find MOVIES array in ${file}`)
  // The array literal is plain JavaScript object syntax.
  return new Function(`return ${src.slice(open, close + 2)}`)()
}

export function dedupeSlugs(movies) {
  const seen = new Set()
  const renamed = []
  for (const m of movies) {
    let slug = m.slug
    if (seen.has(slug)) {
      slug = `${m.slug}-${m.year}`
      for (let n = 2; seen.has(slug); n++) slug = `${m.slug}-${n}`
      renamed.push(`${m.slug} → ${slug}`)
      m.slug = slug
    }
    seen.add(slug)
  }
  return renamed
}

async function main() {
  const file = process.argv[2] || 'scripts/legacy-movies.ts'
  const url = process.env.MOVIES_DB_URL
  const key = process.env.MOVIES_DB_SERVICE_ROLE_KEY
  const db = restClient(url, key)

  const movies = loadLegacyMovies(file)
  console.log(`📦 ${movies.length} movies read from ${file}`)
  const renamed = dedupeSlugs(movies)
  if (renamed.length) console.log(`✏️  Renamed duplicate slugs:\n   ${renamed.join('\n   ')}`)

  const rows = movies.map((m, i) => toRow(m, i + 1))
  const BATCH = 200
  for (let i = 0; i < rows.length; i += BATCH) {
    await db.upsert(rows.slice(i, i + BATCH))
    console.log(`   ⬆️  ${Math.min(i + BATCH, rows.length)}/${rows.length}`)
  }

  // Verify
  const stored = await db.selectAll('slug')
  const storedSlugs = new Set(stored.map((r) => r.slug))
  const missing = movies.filter((m) => !storedSlugs.has(m.slug))
  if (missing.length) {
    console.error(`❌ ${missing.length} movies missing after migration:`, missing.slice(0, 20).map((m) => m.slug))
    process.exit(1)
  }
  console.log(`✅ Done: ${stored.length} rows in Supabase, all ${movies.length} source movies present.`)
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => {
    console.error(e)
    process.exit(1)
  })
}
