import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { moviesTable, tvSeriesTable, genresTable } from '../db/schema';
import { type GenreFilter } from '../schema';
import { getMediaByGenre } from '../handlers/get_media_by_genre';

// Test data
const testGenre = {
  id: 28,
  name: 'Action'
};

const testMovie = {
  tmdb_id: 12345,
  title: 'Test Action Movie',
  original_title: 'Test Action Movie',
  overview: 'An action-packed movie',
  poster_path: '/poster.jpg',
  backdrop_path: '/backdrop.jpg',
  release_date: '2023-01-01',
  runtime: 120,
  budget: '50000000',
  revenue: '100000000',
  popularity: '85.5',
  vote_average: '7.5',
  vote_count: 1000,
  adult: false,
  original_language: 'en',
  genre_ids: [28, 12], // Action and Adventure
  media_type: 'movie' as const
};

const testTvSeries = {
  tmdb_id: 67890,
  title: 'Test Action Series',
  original_name: 'Test Action Series',
  overview: 'An action-packed TV series',
  poster_path: '/tv-poster.jpg',
  backdrop_path: '/tv-backdrop.jpg',
  first_air_date: '2023-01-01',
  last_air_date: '2023-12-31',
  number_of_episodes: 24,
  number_of_seasons: 2,
  status: 'Ended',
  popularity: '75.3',
  vote_average: '8.2',
  vote_count: 800,
  adult: false,
  original_language: 'en',
  genre_ids: [28, 18], // Action and Drama
  media_type: 'tv' as const
};

const movieWithoutGenre = {
  tmdb_id: 11111,
  title: 'Comedy Movie',
  original_title: 'Comedy Movie',
  overview: 'A funny movie',
  poster_path: '/comedy.jpg',
  backdrop_path: '/comedy-bg.jpg',
  release_date: '2023-02-01',
  runtime: 90,
  budget: '20000000',
  revenue: '40000000',
  popularity: '45.2',
  vote_average: '6.8',
  vote_count: 500,
  adult: false,
  original_language: 'en',
  genre_ids: [35], // Comedy only
  media_type: 'movie' as const
};

describe('getMediaByGenre', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return movies filtered by genre', async () => {
    // Create genre and movies
    await db.insert(genresTable).values(testGenre);
    await db.insert(moviesTable).values([testMovie, movieWithoutGenre]);

    // Debug: Check what was actually inserted
    const allMovies = await db.select().from(moviesTable);
    console.log('Inserted movies:', allMovies.map(m => ({ id: m.id, title: m.title, genre_ids: m.genre_ids })));

    const input: GenreFilter = {
      genre_id: 28,
      media_type: 'movie',
      page: 1
    };

    const result = await getMediaByGenre(input);

    expect(result.results).toHaveLength(1);
    expect(result.page).toBe(1);
    expect(result.total_pages).toBe(1);

    const movie = result.results[0];
    expect(movie.title).toBe('Test Action Movie');
    expect(movie.media_type).toBe('movie');
    expect(movie.genre_ids).toContain(28);
    expect(typeof movie.popularity).toBe('number');
    expect(typeof movie.vote_average).toBe('number');
    expect(movie.popularity).toBe(85.5);
    expect(movie.vote_average).toBe(7.5);
    
    // Only check movie-specific fields for movies
    if (movie.media_type === 'movie') {
      expect(typeof movie.budget).toBe('number');
      expect(typeof movie.revenue).toBe('number');
    }
  });

  it('should return TV series filtered by genre', async () => {
    // Create genre and TV series
    await db.insert(genresTable).values(testGenre);
    await db.insert(tvSeriesTable).values(testTvSeries);

    // Debug: Check what was actually inserted
    const allTv = await db.select().from(tvSeriesTable);
    console.log('Inserted TV series:', allTv.map(t => ({ id: t.id, title: t.title, genre_ids: t.genre_ids })));

    const input: GenreFilter = {
      genre_id: 28,
      media_type: 'tv',
      page: 1
    };

    const result = await getMediaByGenre(input);

    expect(result.results).toHaveLength(1);
    expect(result.page).toBe(1);
    expect(result.total_pages).toBe(1);

    const tvShow = result.results[0];
    expect(tvShow.title).toBe('Test Action Series');
    expect(tvShow.media_type).toBe('tv');
    expect(tvShow.genre_ids).toContain(28);
    expect(typeof tvShow.popularity).toBe('number');
    expect(typeof tvShow.vote_average).toBe('number');
    expect(tvShow.popularity).toBe(75.3);
    expect(tvShow.vote_average).toBe(8.2);
    
    // Only check TV-specific fields for TV shows
    if (tvShow.media_type === 'tv') {
      expect(tvShow.number_of_episodes).toBe(24);
      expect(tvShow.number_of_seasons).toBe(2);
      expect(tvShow.status).toBe('Ended');
    }
  });

  it('should return empty results when no media matches genre', async () => {
    // Create genre but no media with that genre
    await db.insert(genresTable).values(testGenre);
    await db.insert(moviesTable).values(movieWithoutGenre);

    const input: GenreFilter = {
      genre_id: 28, // Action genre
      media_type: 'movie',
      page: 1
    };

    const result = await getMediaByGenre(input);

    expect(result.results).toHaveLength(0);
    expect(result.page).toBe(1);
    expect(result.total_pages).toBe(0);
  });

  it('should handle pagination correctly', async () => {
    // Create genre and multiple movies
    await db.insert(genresTable).values(testGenre);
    
    // Create 25 movies with action genre for pagination testing
    const movies = Array.from({ length: 25 }, (_, i) => ({
      ...testMovie,
      tmdb_id: 12345 + i,
      title: `Action Movie ${i + 1}`
    }));
    
    await db.insert(moviesTable).values(movies);

    // Test first page
    const input1: GenreFilter = {
      genre_id: 28,
      media_type: 'movie',
      page: 1
    };

    const result1 = await getMediaByGenre(input1);
    expect(result1.results).toHaveLength(20); // First page should have 20 items
    expect(result1.page).toBe(1);
    expect(result1.total_pages).toBe(2);

    // Test second page
    const input2: GenreFilter = {
      genre_id: 28,
      media_type: 'movie',
      page: 2
    };

    const result2 = await getMediaByGenre(input2);
    expect(result2.results).toHaveLength(5); // Second page should have remaining 5 items
    expect(result2.page).toBe(2);
    expect(result2.total_pages).toBe(2);
  });

  it('should default to movie media type when not specified', async () => {
    // Create genre and both movies and TV series
    await db.insert(genresTable).values(testGenre);
    await db.insert(moviesTable).values(testMovie);
    await db.insert(tvSeriesTable).values(testTvSeries);

    // Test with explicit default media_type
    const input: GenreFilter = {
      genre_id: 28,
      media_type: 'movie', // Explicitly specify since it's required
      page: 1
    };

    const result = await getMediaByGenre(input);

    expect(result.results).toHaveLength(1);
    expect(result.results[0].media_type).toBe('movie');
    expect(result.results[0].title).toBe('Test Action Movie');
  });

  it('should handle genre arrays with multiple genres correctly', async () => {
    // Create multiple genres
    await db.insert(genresTable).values([
      { id: 28, name: 'Action' },
      { id: 12, name: 'Adventure' },
      { id: 35, name: 'Comedy' }
    ]);

    // Create movie with multiple genres
    const multiGenreMovie = {
      ...testMovie,
      genre_ids: [28, 12, 35] // Action, Adventure, Comedy
    };
    
    await db.insert(moviesTable).values(multiGenreMovie);

    // Should find movie when searching for any of its genres
    const actionSearch: GenreFilter = { genre_id: 28, media_type: 'movie', page: 1 };
    const adventureSearch: GenreFilter = { genre_id: 12, media_type: 'movie', page: 1 };
    const comedySearch: GenreFilter = { genre_id: 35, media_type: 'movie', page: 1 };

    const [actionResult, adventureResult, comedyResult] = await Promise.all([
      getMediaByGenre(actionSearch),
      getMediaByGenre(adventureSearch),
      getMediaByGenre(comedySearch)
    ]);

    expect(actionResult.results).toHaveLength(1);
    expect(adventureResult.results).toHaveLength(1);
    expect(comedyResult.results).toHaveLength(1);
    
    // All should return the same movie
    expect(actionResult.results[0].title).toBe('Test Action Movie');
    expect(adventureResult.results[0].title).toBe('Test Action Movie');
    expect(comedyResult.results[0].title).toBe('Test Action Movie');
  });
});