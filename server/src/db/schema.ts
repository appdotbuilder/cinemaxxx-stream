import { 
  serial, 
  text, 
  pgTable, 
  timestamp, 
  numeric, 
  integer, 
  boolean,
  json,
  pgEnum
} from 'drizzle-orm/pg-core';

// Enum for media types
export const mediaTypeEnum = pgEnum('media_type', ['movie', 'tv']);

// Genres table
export const genresTable = pgTable('genres', {
  id: integer('id').primaryKey(), // TMDB genre ID
  name: text('name').notNull(),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});

// Movies table
export const moviesTable = pgTable('movies', {
  id: serial('id').primaryKey(),
  tmdb_id: integer('tmdb_id').notNull().unique(),
  title: text('title').notNull(),
  original_title: text('original_title').notNull(),
  overview: text('overview'),
  poster_path: text('poster_path'),
  backdrop_path: text('backdrop_path'),
  release_date: text('release_date'), // Store as string to match TMDB format
  runtime: integer('runtime'),
  budget: numeric('budget', { precision: 15, scale: 2 }),
  revenue: numeric('revenue', { precision: 15, scale: 2 }),
  popularity: numeric('popularity', { precision: 10, scale: 3 }).notNull(),
  vote_average: numeric('vote_average', { precision: 3, scale: 1 }).notNull(),
  vote_count: integer('vote_count').notNull(),
  adult: boolean('adult').notNull(),
  original_language: text('original_language').notNull(),
  genre_ids: json('genre_ids').$type<number[]>().notNull(),
  media_type: mediaTypeEnum('media_type').notNull().default('movie'),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});

// TV Series table
export const tvSeriesTable = pgTable('tv_series', {
  id: serial('id').primaryKey(),
  tmdb_id: integer('tmdb_id').notNull().unique(),
  title: text('name').notNull(), // TV shows use 'name' in TMDB
  original_name: text('original_name').notNull(),
  overview: text('overview'),
  poster_path: text('poster_path'),
  backdrop_path: text('backdrop_path'),
  first_air_date: text('first_air_date'), // Store as string to match TMDB format
  last_air_date: text('last_air_date'),
  number_of_episodes: integer('number_of_episodes'),
  number_of_seasons: integer('number_of_seasons'),
  status: text('status'),
  popularity: numeric('popularity', { precision: 10, scale: 3 }).notNull(),
  vote_average: numeric('vote_average', { precision: 3, scale: 1 }).notNull(),
  vote_count: integer('vote_count').notNull(),
  adult: boolean('adult').notNull(),
  original_language: text('original_language').notNull(),
  genre_ids: json('genre_ids').$type<number[]>().notNull(),
  media_type: mediaTypeEnum('media_type').notNull().default('tv'),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});

// TypeScript types for the table schemas
export type Genre = typeof genresTable.$inferSelect;
export type NewGenre = typeof genresTable.$inferInsert;

export type Movie = typeof moviesTable.$inferSelect;
export type NewMovie = typeof moviesTable.$inferInsert;

export type TvSeries = typeof tvSeriesTable.$inferSelect;
export type NewTvSeries = typeof tvSeriesTable.$inferInsert;

// Export all tables for relation queries
export const tables = { 
  genres: genresTable, 
  movies: moviesTable, 
  tvSeries: tvSeriesTable 
};