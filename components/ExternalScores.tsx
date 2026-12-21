import type { Movie } from '@/lib/types'

/** Outside scores: IMDb and Rotten Tomatoes for reviewed films, otherwise the source of the score shown. */
export default function ExternalScores({ movie }: { movie: Pick<Movie, 'audience_score' | 'imdb_rating' | 'rotten_tomatoes'> }) {
  if (movie.audience_score) return <span className="text-gray-500">TMDB {movie.imdb_rating}</span>
  return (
    <span className="flex flex-wrap gap-x-3 text-gray-500 [&>span]:whitespace-nowrap">
      <span>IMDb {movie.imdb_rating}</span>
      {movie.rotten_tomatoes != null && <span>Rotten Tomatoes {movie.rotten_tomatoes}%</span>}
    </span>
  )
}
