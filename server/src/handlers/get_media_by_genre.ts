import { db } from '../db';
import { moviesTable, tvSeriesTable } from '../db/schema';
import { type GenreFilter, type Media } from '../schema';
import { sql } from 'drizzle-orm';

export async function getMediaByGenre(input: GenreFilter): Promise<{ results: Media[], total_pages: number, page: number }> {
  try {
    const limit = 20; // Standard pagination size
    const offset = (input.page - 1) * limit;

    let results: Media[] = [];
    let totalCount = 0;

    if (input.media_type === 'movie') {
      // Query movies with genre filter using JSON_CONTAINS or jsonb_path_exists
      const movieQuery = db.select()
        .from(moviesTable)
        .where(
          sql`${moviesTable.genre_ids}::jsonb @> ${JSON.stringify([input.genre_id])}`
        )
        .limit(limit)
        .offset(offset);

      const countQuery = db.select({ count: sql<number>`count(*)::int` })
        .from(moviesTable)
        .where(
          sql`${moviesTable.genre_ids}::jsonb @> ${JSON.stringify([input.genre_id])}`
        );

      const [movieResults, countResults] = await Promise.all([
        movieQuery.execute(),
        countQuery.execute()
      ]);

      totalCount = countResults[0]?.count || 0;

      // Convert movies to Media format with numeric conversions
      results = movieResults.map(movie => ({
        id: movie.id,
        tmdb_id: movie.tmdb_id,
        title: movie.title,
        overview: movie.overview,
        poster_path: movie.poster_path,
        backdrop_path: movie.backdrop_path,
        popularity: parseFloat(movie.popularity),
        vote_average: parseFloat(movie.vote_average),
        vote_count: movie.vote_count,
        adult: movie.adult,
        original_language: movie.original_language,
        genre_ids: movie.genre_ids,
        created_at: movie.created_at,
        updated_at: movie.updated_at,
        original_title: movie.original_title,
        release_date: movie.release_date,
        runtime: movie.runtime,
        budget: movie.budget ? parseFloat(movie.budget) : null,
        revenue: movie.revenue ? parseFloat(movie.revenue) : null,
        media_type: 'movie' as const
      }));

    } else { // media_type === 'tv'
      // Query TV series with genre filter using JSON_CONTAINS or jsonb_path_exists
      const tvQuery = db.select()
        .from(tvSeriesTable)
        .where(
          sql`${tvSeriesTable.genre_ids}::jsonb @> ${JSON.stringify([input.genre_id])}`
        )
        .limit(limit)
        .offset(offset);

      const countQuery = db.select({ count: sql<number>`count(*)::int` })
        .from(tvSeriesTable)
        .where(
          sql`${tvSeriesTable.genre_ids}::jsonb @> ${JSON.stringify([input.genre_id])}`
        );

      const [tvResults, countResults] = await Promise.all([
        tvQuery.execute(),
        countQuery.execute()
      ]);

      totalCount = countResults[0]?.count || 0;

      // Convert TV series to Media format with numeric conversions
      results = tvResults.map(tv => ({
        id: tv.id,
        tmdb_id: tv.tmdb_id,
        title: tv.title,
        overview: tv.overview,
        poster_path: tv.poster_path,
        backdrop_path: tv.backdrop_path,
        popularity: parseFloat(tv.popularity),
        vote_average: parseFloat(tv.vote_average),
        vote_count: tv.vote_count,
        adult: tv.adult,
        original_language: tv.original_language,
        genre_ids: tv.genre_ids,
        created_at: tv.created_at,
        updated_at: tv.updated_at,
        original_name: tv.original_name,
        first_air_date: tv.first_air_date,
        last_air_date: tv.last_air_date,
        number_of_episodes: tv.number_of_episodes,
        number_of_seasons: tv.number_of_seasons,
        status: tv.status,
        media_type: 'tv' as const
      }));
    }

    const totalPages = Math.ceil(totalCount / limit);

    return {
      results,
      total_pages: totalPages,
      page: input.page
    };
  } catch (error) {
    console.error('Get media by genre failed:', error);
    throw error;
  }
}