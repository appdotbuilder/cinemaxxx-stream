import { db } from '../db';
import { moviesTable } from '../db/schema';
import { type Movie } from '../schema';
import { sql } from 'drizzle-orm';

const HORROR_GENRE_ID = 27; // TMDB Horror genre ID
const MOVIES_PER_PAGE = 20;

export async function getHorrorMovies(page: number = 1): Promise<{ results: Movie[], total_pages: number, page: number }> {
  try {
    const offset = (page - 1) * MOVIES_PER_PAGE;

    // Get horror movies using JSON contains operator for genre_ids array
    const moviesQuery = db.select()
      .from(moviesTable)
      .where(sql`${moviesTable.genre_ids}::jsonb @> ${JSON.stringify([HORROR_GENRE_ID])}::jsonb`)
      .orderBy(sql`${moviesTable.popularity} DESC`)
      .limit(MOVIES_PER_PAGE)
      .offset(offset);

    const movies = await moviesQuery.execute();

    // Get total count for pagination
    const countQuery = db.select({ count: sql<number>`count(*)` })
      .from(moviesTable)
      .where(sql`${moviesTable.genre_ids}::jsonb @> ${JSON.stringify([HORROR_GENRE_ID])}::jsonb`);

    const countResult = await countQuery.execute();
    const totalCount = countResult[0]?.count || 0;
    const totalPages = Math.ceil(totalCount / MOVIES_PER_PAGE);

    // Convert numeric fields back to numbers
    const results: Movie[] = movies.map(movie => ({
      ...movie,
      popularity: parseFloat(movie.popularity),
      vote_average: parseFloat(movie.vote_average),
      budget: movie.budget ? parseFloat(movie.budget) : null,
      revenue: movie.revenue ? parseFloat(movie.revenue) : null,
      media_type: 'movie' as const
    }));

    return {
      results,
      total_pages: totalPages,
      page
    };
  } catch (error) {
    console.error('Failed to get horror movies:', error);
    throw error;
  }
}