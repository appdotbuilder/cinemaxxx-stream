import { db } from '../db';
import { moviesTable } from '../db/schema';
import { type CreateMovieInput, type Movie } from '../schema';
import { eq } from 'drizzle-orm';

export async function createMovie(input: CreateMovieInput): Promise<Movie> {
  try {
    // Check if movie already exists by tmdb_id
    const existing = await db.select()
      .from(moviesTable)
      .where(eq(moviesTable.tmdb_id, input.tmdb_id))
      .execute();

    if (existing.length > 0) {
      // Update existing movie
      const result = await db.update(moviesTable)
        .set({
          title: input.title,
          original_title: input.original_title,
          overview: input.overview,
          poster_path: input.poster_path,
          backdrop_path: input.backdrop_path,
          release_date: input.release_date,
          runtime: input.runtime || null,
          budget: input.budget?.toString() || null, // Convert numeric to string
          revenue: input.revenue?.toString() || null, // Convert numeric to string
          popularity: input.popularity.toString(), // Convert numeric to string
          vote_average: input.vote_average.toString(), // Convert numeric to string
          vote_count: input.vote_count,
          adult: input.adult,
          original_language: input.original_language,
          genre_ids: input.genre_ids,
          updated_at: new Date(),
        })
        .where(eq(moviesTable.tmdb_id, input.tmdb_id))
        .returning()
        .execute();

      const movie = result[0];
      return {
        ...movie,
        budget: movie.budget ? parseFloat(movie.budget) : null, // Convert string back to number
        revenue: movie.revenue ? parseFloat(movie.revenue) : null, // Convert string back to number
        popularity: parseFloat(movie.popularity), // Convert string back to number
        vote_average: parseFloat(movie.vote_average), // Convert string back to number
        media_type: 'movie' as const, // Ensure correct literal type
      };
    } else {
      // Insert new movie
      const result = await db.insert(moviesTable)
        .values({
          tmdb_id: input.tmdb_id,
          title: input.title,
          original_title: input.original_title,
          overview: input.overview,
          poster_path: input.poster_path,
          backdrop_path: input.backdrop_path,
          release_date: input.release_date,
          runtime: input.runtime || null,
          budget: input.budget?.toString() || null, // Convert numeric to string
          revenue: input.revenue?.toString() || null, // Convert numeric to string
          popularity: input.popularity.toString(), // Convert numeric to string
          vote_average: input.vote_average.toString(), // Convert numeric to string
          vote_count: input.vote_count,
          adult: input.adult,
          original_language: input.original_language,
          genre_ids: input.genre_ids,
          media_type: 'movie', // Explicitly set media type
        })
        .returning()
        .execute();

      const movie = result[0];
      return {
        ...movie,
        budget: movie.budget ? parseFloat(movie.budget) : null, // Convert string back to number
        revenue: movie.revenue ? parseFloat(movie.revenue) : null, // Convert string back to number
        popularity: parseFloat(movie.popularity), // Convert string back to number
        vote_average: parseFloat(movie.vote_average), // Convert string back to number
        media_type: 'movie' as const, // Ensure correct literal type
      };
    }
  } catch (error) {
    console.error('Movie creation/update failed:', error);
    throw error;
  }
}

export async function syncPopularMovies(page: number = 1): Promise<Movie[]> {
  try {
    // This function would typically fetch from TMDB API
    // For now, it returns movies from our local database
    // In a real implementation, you would:
    // 1. Fetch from TMDB /movie/popular endpoint
    // 2. Transform the data to CreateMovieInput format
    // 3. Call createMovie for each movie to sync with local database

    const movies = await db.select()
      .from(moviesTable)
      .limit(20)
      .offset((page - 1) * 20)
      .execute();

    return movies.map(movie => ({
      ...movie,
      budget: movie.budget ? parseFloat(movie.budget) : null, // Convert string back to number
      revenue: movie.revenue ? parseFloat(movie.revenue) : null, // Convert string back to number
      popularity: parseFloat(movie.popularity), // Convert string back to number
      vote_average: parseFloat(movie.vote_average), // Convert string back to number
      media_type: 'movie' as const, // Ensure correct literal type
    }));
  } catch (error) {
    console.error('Movie sync failed:', error);
    throw error;
  }
}