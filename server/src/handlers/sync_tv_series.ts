import { db } from '../db';
import { tvSeriesTable } from '../db/schema';
import { type CreateTvSeriesInput, type TvSeries } from '../schema';
import { eq } from 'drizzle-orm';

export async function syncPopularTvSeries(page: number = 1): Promise<TvSeries[]> {
    // This is a placeholder declaration! Real code should be implemented here.
    // The goal of this handler is to synchronize popular TV series from TMDB API with local database.
    // Should fetch from TMDB /tv/popular endpoint and store in local database.
    return Promise.resolve([]);
}

export async function createTvSeries(input: CreateTvSeriesInput): Promise<TvSeries> {
  try {
    // Check if TV series with this TMDB ID already exists
    const existingSeries = await db.select()
      .from(tvSeriesTable)
      .where(eq(tvSeriesTable.tmdb_id, input.tmdb_id))
      .execute();

    if (existingSeries.length > 0) {
      // Update existing TV series
      const updateResult = await db.update(tvSeriesTable)
        .set({
          title: input.title,
          original_name: input.original_name,
          overview: input.overview,
          poster_path: input.poster_path,
          backdrop_path: input.backdrop_path,
          first_air_date: input.first_air_date,
          last_air_date: input.last_air_date || null,
          number_of_episodes: input.number_of_episodes || null,
          number_of_seasons: input.number_of_seasons || null,
          status: input.status || null,
          popularity: input.popularity.toString(), // Convert number to string for numeric column
          vote_average: input.vote_average.toString(), // Convert number to string for numeric column
          vote_count: input.vote_count,
          adult: input.adult,
          original_language: input.original_language,
          genre_ids: input.genre_ids,
          updated_at: new Date(),
        })
        .where(eq(tvSeriesTable.tmdb_id, input.tmdb_id))
        .returning()
        .execute();

      // Convert numeric fields back to numbers before returning
      const updatedSeries = updateResult[0];
      return {
        ...updatedSeries,
        popularity: parseFloat(updatedSeries.popularity), // Convert string back to number
        vote_average: parseFloat(updatedSeries.vote_average), // Convert string back to number
        media_type: 'tv' as const, // Ensure correct literal type
      };
    } else {
      // Insert new TV series
      const insertResult = await db.insert(tvSeriesTable)
        .values({
          tmdb_id: input.tmdb_id,
          title: input.title,
          original_name: input.original_name,
          overview: input.overview,
          poster_path: input.poster_path,
          backdrop_path: input.backdrop_path,
          first_air_date: input.first_air_date,
          last_air_date: input.last_air_date || null,
          number_of_episodes: input.number_of_episodes || null,
          number_of_seasons: input.number_of_seasons || null,
          status: input.status || null,
          popularity: input.popularity.toString(), // Convert number to string for numeric column
          vote_average: input.vote_average.toString(), // Convert number to string for numeric column
          vote_count: input.vote_count,
          adult: input.adult,
          original_language: input.original_language,
          genre_ids: input.genre_ids,
          media_type: 'tv',
        })
        .returning()
        .execute();

      // Convert numeric fields back to numbers before returning
      const newSeries = insertResult[0];
      return {
        ...newSeries,
        popularity: parseFloat(newSeries.popularity), // Convert string back to number
        vote_average: parseFloat(newSeries.vote_average), // Convert string back to number
        media_type: 'tv' as const, // Ensure correct literal type
      };
    }
  } catch (error) {
    console.error('TV series creation/update failed:', error);
    throw error;
  }
}