import { db } from '../db';
import { tvSeriesTable } from '../db/schema';
import { type TvSeries } from '../schema';
import { desc } from 'drizzle-orm';

const DEFAULT_LIMIT = 20;

export async function getTvSeries(page: number = 1): Promise<{ results: TvSeries[], total_pages: number, page: number }> {
  try {
    const offset = (page - 1) * DEFAULT_LIMIT;

    // Get total count for pagination
    const totalCountResult = await db.select({ count: db.$count(tvSeriesTable) })
      .from(tvSeriesTable)
      .execute();
    
    const totalCount = totalCountResult[0]?.count || 0;
    const totalPages = Math.ceil(totalCount / DEFAULT_LIMIT);

    // Build query for TV series with pagination and ordering
    const results = await db.select()
      .from(tvSeriesTable)
      .orderBy(desc(tvSeriesTable.popularity))
      .limit(DEFAULT_LIMIT)
      .offset(offset)
      .execute();

    // Convert numeric fields back to numbers and map database fields to schema fields
    const tvSeries = results.map(series => ({
      id: series.id,
      tmdb_id: series.tmdb_id,
      title: series.title, // Database field is 'name' but mapped as 'title'
      original_name: series.original_name,
      overview: series.overview,
      poster_path: series.poster_path,
      backdrop_path: series.backdrop_path,
      first_air_date: series.first_air_date,
      last_air_date: series.last_air_date,
      number_of_episodes: series.number_of_episodes,
      number_of_seasons: series.number_of_seasons,
      status: series.status,
      popularity: parseFloat(series.popularity),
      vote_average: parseFloat(series.vote_average),
      vote_count: series.vote_count,
      adult: series.adult,
      original_language: series.original_language,
      genre_ids: series.genre_ids,
      media_type: 'tv' as const,
      created_at: series.created_at,
      updated_at: series.updated_at
    }));

    return {
      results: tvSeries,
      total_pages: totalPages,
      page
    };
  } catch (error) {
    console.error('TV series retrieval failed:', error);
    throw error;
  }
}