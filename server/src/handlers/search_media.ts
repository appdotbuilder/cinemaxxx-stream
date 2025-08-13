import { db } from '../db';
import { moviesTable, tvSeriesTable } from '../db/schema';
import { type SearchQuery, type Media } from '../schema';
import { or, ilike, and, SQL } from 'drizzle-orm';

export async function searchMedia(input: SearchQuery): Promise<{ results: Media[], total_pages: number, page: number }> {
  try {
    const { query, media_type, page } = input;
    const limit = 20; // Standard page size for search results
    const offset = (page - 1) * limit;

    const results: Media[] = [];
    let totalCount = 0;

    // Search movies if media_type is 'movie' or 'all'
    if (media_type === 'movie' || media_type === 'all') {
      const movieConditions: SQL<unknown>[] = [
        or(
          ilike(moviesTable.title, `%${query}%`),
          ilike(moviesTable.original_title, `%${query}%`),
          ilike(moviesTable.overview, `%${query}%`)
        )!
      ];

      // Get total count for movies
      const movieCountResult = await db.select()
        .from(moviesTable)
        .where(and(...movieConditions))
        .execute();
      const movieCount = movieCountResult.length;

      // Get movie results with or without pagination
      let movieResults;
      if (media_type === 'movie') {
        // Apply pagination for single media type search
        movieResults = await db.select()
          .from(moviesTable)
          .where(and(...movieConditions))
          .limit(limit)
          .offset(offset)
          .execute();
      } else {
        // Get all results for combined search
        movieResults = await db.select()
          .from(moviesTable)
          .where(and(...movieConditions))
          .execute();
      }

      // Convert movies to Media type with proper numeric conversions
      const movies: Media[] = movieResults.map(movie => ({
        ...movie,
        budget: movie.budget ? parseFloat(movie.budget) : null,
        revenue: movie.revenue ? parseFloat(movie.revenue) : null,
        popularity: parseFloat(movie.popularity),
        vote_average: parseFloat(movie.vote_average),
        media_type: 'movie' as const
      }));

      results.push(...movies);
      totalCount += movieCount;
    }

    // Search TV series if media_type is 'tv' or 'all'
    if (media_type === 'tv' || media_type === 'all') {
      const tvConditions: SQL<unknown>[] = [
        or(
          ilike(tvSeriesTable.title, `%${query}%`),
          ilike(tvSeriesTable.original_name, `%${query}%`),
          ilike(tvSeriesTable.overview, `%${query}%`)
        )!
      ];

      // Get total count for TV series
      const tvCountResult = await db.select()
        .from(tvSeriesTable)
        .where(and(...tvConditions))
        .execute();
      const tvCount = tvCountResult.length;

      // Get TV results with or without pagination
      let tvResults;
      if (media_type === 'tv') {
        // Apply pagination for single media type search
        tvResults = await db.select()
          .from(tvSeriesTable)
          .where(and(...tvConditions))
          .limit(limit)
          .offset(offset)
          .execute();
      } else {
        // Get all results for combined search
        tvResults = await db.select()
          .from(tvSeriesTable)
          .where(and(...tvConditions))
          .execute();
      }

      // Convert TV series to Media type with proper numeric conversions
      const tvSeries: Media[] = tvResults.map(tv => ({
        ...tv,
        popularity: parseFloat(tv.popularity),
        vote_average: parseFloat(tv.vote_average),
        media_type: 'tv' as const
      }));

      results.push(...tvSeries);
      totalCount += tvCount;
    }

    // If searching all media types, apply pagination to combined results
    if (media_type === 'all') {
      // Sort by popularity (descending) and apply pagination
      results.sort((a, b) => b.popularity - a.popularity);
      const paginatedResults = results.slice(offset, offset + limit);
      
      return {
        results: paginatedResults,
        total_pages: Math.ceil(totalCount / limit),
        page
      };
    }

    // For single media type, results are already paginated
    return {
      results,
      total_pages: Math.ceil(totalCount / limit),
      page
    };

  } catch (error) {
    console.error('Media search failed:', error);
    throw error;
  }
}