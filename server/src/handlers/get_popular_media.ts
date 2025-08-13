import { type PopularFilter, type Media, tmdbMovieSchema, tmdbTvSeriesSchema, popularFilterSchema } from '../schema';
import { z } from 'zod';

// TMDB API response schema
const tmdbPopularResponseSchema = z.object({
  page: z.number(),
  results: z.array(z.union([tmdbMovieSchema, tmdbTvSeriesSchema])),
  total_pages: z.number(),
  total_results: z.number(),
});

export async function getPopularMedia(input: PopularFilter): Promise<{ results: Media[], total_pages: number, page: number }> {
  try {
    // Parse input to apply Zod defaults
    const validatedInput = popularFilterSchema.parse(input);
    
    const apiKey = process.env['TMDB_API_KEY'];
    if (!apiKey) {
      throw new Error('TMDB_API_KEY environment variable is required');
    }

    // Construct the appropriate TMDB endpoint
    const endpoint = validatedInput.media_type === 'movie' ? 'movie/popular' : 'tv/popular';
    const url = `https://api.themoviedb.org/3/${endpoint}?api_key=${apiKey}&page=${validatedInput.page}`;

    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`TMDB API request failed: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    const parsedData = tmdbPopularResponseSchema.parse(data);

    // Transform TMDB data to our Media format
    const transformedResults: Media[] = parsedData.results.map(item => {
      if (validatedInput.media_type === 'movie') {
        // Transform movie data
        const movie = item as z.infer<typeof tmdbMovieSchema>;
        return {
          id: movie.id, // Using TMDB ID as primary ID for API responses
          tmdb_id: movie.id,
          title: movie.title,
          original_title: movie.original_title,
          overview: movie.overview,
          poster_path: movie.poster_path,
          backdrop_path: movie.backdrop_path,
          release_date: movie.release_date,
          runtime: null,
          budget: null,
          revenue: null,
          popularity: movie.popularity,
          vote_average: movie.vote_average,
          vote_count: movie.vote_count,
          adult: movie.adult,
          original_language: movie.original_language,
          genre_ids: movie.genre_ids,
          media_type: 'movie' as const,
          created_at: new Date(),
          updated_at: new Date(),
        } as Media;
      } else {
        // Transform TV series data
        const tvSeries = item as z.infer<typeof tmdbTvSeriesSchema>;
        return {
          id: tvSeries.id, // Using TMDB ID as primary ID for API responses
          tmdb_id: tvSeries.id,
          title: tvSeries.name,
          original_name: tvSeries.original_name,
          overview: tvSeries.overview,
          poster_path: tvSeries.poster_path,
          backdrop_path: tvSeries.backdrop_path,
          first_air_date: tvSeries.first_air_date,
          last_air_date: null,
          number_of_episodes: null,
          number_of_seasons: null,
          status: null,
          popularity: tvSeries.popularity,
          vote_average: tvSeries.vote_average,
          vote_count: tvSeries.vote_count,
          adult: tvSeries.adult,
          original_language: tvSeries.original_language,
          genre_ids: tvSeries.genre_ids,
          media_type: 'tv' as const,
          created_at: new Date(),
          updated_at: new Date(),
        } as Media;
      }
    });

    return {
      results: transformedResults,
      total_pages: parsedData.total_pages,
      page: parsedData.page,
    };
  } catch (error) {
    console.error('Failed to fetch popular media:', error);
    throw error;
  }
}