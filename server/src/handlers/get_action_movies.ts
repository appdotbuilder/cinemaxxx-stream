import { db } from '../db';
import { moviesTable } from '../db/schema';
import { type Movie } from '../schema';
import { sql, desc } from 'drizzle-orm';

export const getActionMovies = async (page: number = 1): Promise<{ results: Movie[], total_pages: number, page: number }> => {
  try {
    const limit = 20; // Standard page size
    const offset = (page - 1) * limit;
    const actionGenreId = 28; // TMDB Action genre ID

    // Query for action movies (movies that have genre ID 28 in their genre_ids array)
    // Using PostgreSQL jsonb operators: ? checks if key/element exists, @> checks containment
    const query = db.select()
      .from(moviesTable)
      .where(sql`${moviesTable.genre_ids}::jsonb @> ${JSON.stringify([actionGenreId])}::jsonb`)
      .orderBy(desc(moviesTable.popularity))
      .limit(limit)
      .offset(offset);

    const results = await query.execute();

    // Get total count for pagination
    const countQuery = db.select({ count: sql<number>`count(*)` })
      .from(moviesTable)
      .where(sql`${moviesTable.genre_ids}::jsonb @> ${JSON.stringify([actionGenreId])}::jsonb`);

    const [{ count }] = await countQuery.execute();
    const totalPages = Math.ceil(count / limit);

    // Convert numeric fields back to numbers
    const movies: Movie[] = results.map(movie => ({
      ...movie,
      popularity: parseFloat(movie.popularity),
      vote_average: parseFloat(movie.vote_average),
      budget: movie.budget ? parseFloat(movie.budget) : null,
      revenue: movie.revenue ? parseFloat(movie.revenue) : null,
      media_type: 'movie' as const
    }));

    return {
      results: movies,
      total_pages: totalPages,
      page
    };
  } catch (error) {
    console.error('Failed to get action movies:', error);
    throw error;
  }
};