import { z } from 'zod';

// Genre schema
export const genreSchema = z.object({
  id: z.number(),
  name: z.string(),
});

export type Genre = z.infer<typeof genreSchema>;

// Base media schema (shared between movies and TV shows)
export const baseMediaSchema = z.object({
  id: z.number(),
  tmdb_id: z.number(),
  title: z.string(),
  overview: z.string().nullable(),
  poster_path: z.string().nullable(),
  backdrop_path: z.string().nullable(),
  popularity: z.number(),
  vote_average: z.number(),
  vote_count: z.number(),
  adult: z.boolean(),
  original_language: z.string(),
  genre_ids: z.array(z.number()),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
});

// Movie schema
export const movieSchema = baseMediaSchema.extend({
  original_title: z.string(),
  release_date: z.string().nullable(),
  runtime: z.number().nullable(),
  budget: z.number().nullable(),
  revenue: z.number().nullable(),
  media_type: z.literal('movie'),
});

export type Movie = z.infer<typeof movieSchema>;

// TV series schema
export const tvSeriesSchema = baseMediaSchema.extend({
  original_name: z.string(),
  first_air_date: z.string().nullable(),
  last_air_date: z.string().nullable(),
  number_of_episodes: z.number().nullable(),
  number_of_seasons: z.number().nullable(),
  status: z.string().nullable(),
  media_type: z.literal('tv'),
});

export type TvSeries = z.infer<typeof tvSeriesSchema>;

// Union type for all media
export const mediaSchema = z.union([movieSchema, tvSeriesSchema]);
export type Media = z.infer<typeof mediaSchema>;

// Search query schema
export const searchQuerySchema = z.object({
  query: z.string().min(1),
  media_type: z.enum(['movie', 'tv', 'all']).optional().default('all'),
  page: z.number().int().positive().optional().default(1),
});

export type SearchQuery = z.infer<typeof searchQuerySchema>;

// Genre filter schema
export const genreFilterSchema = z.object({
  genre_id: z.number(),
  media_type: z.enum(['movie', 'tv']).optional().default('movie'),
  page: z.number().int().positive().optional().default(1),
});

export type GenreFilter = z.infer<typeof genreFilterSchema>;

// Popular content filter schema
export const popularFilterSchema = z.object({
  media_type: z.enum(['movie', 'tv']),
  page: z.number().int().positive().optional().default(1),
});

export type PopularFilter = z.infer<typeof popularFilterSchema>;

// TMDB API response schemas for external API integration
export const tmdbMovieSchema = z.object({
  id: z.number(),
  title: z.string(),
  original_title: z.string(),
  overview: z.string(),
  poster_path: z.string().nullable(),
  backdrop_path: z.string().nullable(),
  release_date: z.string(),
  genre_ids: z.array(z.number()),
  popularity: z.number(),
  vote_average: z.number(),
  vote_count: z.number(),
  adult: z.boolean(),
  original_language: z.string(),
});

export type TmdbMovie = z.infer<typeof tmdbMovieSchema>;

export const tmdbTvSeriesSchema = z.object({
  id: z.number(),
  name: z.string(),
  original_name: z.string(),
  overview: z.string(),
  poster_path: z.string().nullable(),
  backdrop_path: z.string().nullable(),
  first_air_date: z.string(),
  genre_ids: z.array(z.number()),
  popularity: z.number(),
  vote_average: z.number(),
  vote_count: z.number(),
  adult: z.boolean(),
  original_language: z.string(),
});

export type TmdbTvSeries = z.infer<typeof tmdbTvSeriesSchema>;

// Input schemas for creating/updating content
export const createMovieInputSchema = z.object({
  tmdb_id: z.number(),
  title: z.string(),
  original_title: z.string(),
  overview: z.string().nullable(),
  poster_path: z.string().nullable(),
  backdrop_path: z.string().nullable(),
  release_date: z.string().nullable(),
  genre_ids: z.array(z.number()),
  popularity: z.number(),
  vote_average: z.number(),
  vote_count: z.number(),
  adult: z.boolean(),
  original_language: z.string(),
  runtime: z.number().nullable().optional(),
  budget: z.number().nullable().optional(),
  revenue: z.number().nullable().optional(),
});

export type CreateMovieInput = z.infer<typeof createMovieInputSchema>;

export const createTvSeriesInputSchema = z.object({
  tmdb_id: z.number(),
  title: z.string(),
  original_name: z.string(),
  overview: z.string().nullable(),
  poster_path: z.string().nullable(),
  backdrop_path: z.string().nullable(),
  first_air_date: z.string().nullable(),
  last_air_date: z.string().nullable().optional(),
  genre_ids: z.array(z.number()),
  popularity: z.number(),
  vote_average: z.number(),
  vote_count: z.number(),
  adult: z.boolean(),
  original_language: z.string(),
  number_of_episodes: z.number().nullable().optional(),
  number_of_seasons: z.number().nullable().optional(),
  status: z.string().nullable().optional(),
});

export type CreateTvSeriesInput = z.infer<typeof createTvSeriesInputSchema>;

export const createGenreInputSchema = z.object({
  id: z.number(),
  name: z.string(),
});

export type CreateGenreInput = z.infer<typeof createGenreInputSchema>;