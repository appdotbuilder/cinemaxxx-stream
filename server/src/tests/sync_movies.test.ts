import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { moviesTable } from '../db/schema';
import { type CreateMovieInput } from '../schema';
import { createMovie, syncPopularMovies } from '../handlers/sync_movies';
import { eq } from 'drizzle-orm';

// Test input for creating a movie
const testMovieInput: CreateMovieInput = {
  tmdb_id: 12345,
  title: 'Test Movie',
  original_title: 'Test Movie Original',
  overview: 'A movie for testing purposes',
  poster_path: '/test-poster.jpg',
  backdrop_path: '/test-backdrop.jpg',
  release_date: '2024-01-15',
  genre_ids: [28, 12, 16],
  popularity: 123.45,
  vote_average: 7.8,
  vote_count: 1500,
  adult: false,
  original_language: 'en',
  runtime: 120,
  budget: 50000000,
  revenue: 150000000,
};

// Test input with minimal required fields
const minimalMovieInput: CreateMovieInput = {
  tmdb_id: 67890,
  title: 'Minimal Movie',
  original_title: 'Minimal Movie Original',
  overview: null,
  poster_path: null,
  backdrop_path: null,
  release_date: null,
  genre_ids: [18],
  popularity: 45.67,
  vote_average: 6.2,
  vote_count: 800,
  adult: false,
  original_language: 'es',
};

describe('createMovie', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should create a new movie with all fields', async () => {
    const result = await createMovie(testMovieInput);

    // Verify all fields are correctly set
    expect(result.tmdb_id).toEqual(12345);
    expect(result.title).toEqual('Test Movie');
    expect(result.original_title).toEqual('Test Movie Original');
    expect(result.overview).toEqual('A movie for testing purposes');
    expect(result.poster_path).toEqual('/test-poster.jpg');
    expect(result.backdrop_path).toEqual('/test-backdrop.jpg');
    expect(result.release_date).toEqual('2024-01-15');
    expect(result.runtime).toEqual(120);
    expect(result.budget).toEqual(50000000);
    expect(result.revenue).toEqual(150000000);
    expect(result.popularity).toEqual(123.45);
    expect(result.vote_average).toEqual(7.8);
    expect(result.vote_count).toEqual(1500);
    expect(result.adult).toEqual(false);
    expect(result.original_language).toEqual('en');
    expect(result.genre_ids).toEqual([28, 12, 16]);
    expect(result.media_type).toEqual('movie');
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);

    // Verify numeric types are correctly converted
    expect(typeof result.budget).toBe('number');
    expect(typeof result.revenue).toBe('number');
    expect(typeof result.popularity).toBe('number');
    expect(typeof result.vote_average).toBe('number');
  });

  it('should create a movie with minimal fields (nulls and optionals)', async () => {
    const result = await createMovie(minimalMovieInput);

    expect(result.tmdb_id).toEqual(67890);
    expect(result.title).toEqual('Minimal Movie');
    expect(result.original_title).toEqual('Minimal Movie Original');
    expect(result.overview).toBeNull();
    expect(result.poster_path).toBeNull();
    expect(result.backdrop_path).toBeNull();
    expect(result.release_date).toBeNull();
    expect(result.runtime).toBeNull();
    expect(result.budget).toBeNull();
    expect(result.revenue).toBeNull();
    expect(result.popularity).toEqual(45.67);
    expect(result.vote_average).toEqual(6.2);
    expect(result.vote_count).toEqual(800);
    expect(result.adult).toEqual(false);
    expect(result.original_language).toEqual('es');
    expect(result.genre_ids).toEqual([18]);
    expect(result.media_type).toEqual('movie');
    expect(result.id).toBeDefined();
  });

  it('should save movie to database correctly', async () => {
    const result = await createMovie(testMovieInput);

    // Query the database directly to verify data persistence
    const movies = await db.select()
      .from(moviesTable)
      .where(eq(moviesTable.id, result.id))
      .execute();

    expect(movies).toHaveLength(1);
    const dbMovie = movies[0];
    
    expect(dbMovie.tmdb_id).toEqual(12345);
    expect(dbMovie.title).toEqual('Test Movie');
    expect(dbMovie.original_title).toEqual('Test Movie Original');
    expect(dbMovie.overview).toEqual('A movie for testing purposes');
    expect(dbMovie.release_date).toEqual('2024-01-15');
    expect(dbMovie.runtime).toEqual(120);
    
    // Verify numeric fields are stored as strings in database
    expect(dbMovie.budget).toEqual('50000000.00');
    expect(dbMovie.revenue).toEqual('150000000.00');
    expect(dbMovie.popularity).toEqual('123.450');
    expect(dbMovie.vote_average).toEqual('7.8');
    
    expect(dbMovie.vote_count).toEqual(1500);
    expect(dbMovie.adult).toEqual(false);
    expect(dbMovie.original_language).toEqual('en');
    expect(dbMovie.genre_ids).toEqual([28, 12, 16]);
    expect(dbMovie.media_type).toEqual('movie');
    expect(dbMovie.created_at).toBeInstanceOf(Date);
    expect(dbMovie.updated_at).toBeInstanceOf(Date);
  });

  it('should update existing movie when tmdb_id already exists', async () => {
    // Create initial movie
    const initialMovie = await createMovie(testMovieInput);
    
    // Create updated input with same tmdb_id but different data
    const updatedInput: CreateMovieInput = {
      ...testMovieInput,
      title: 'Updated Movie Title',
      overview: 'Updated movie description',
      popularity: 200.50,
      vote_average: 8.5,
      vote_count: 2500,
      budget: 75000000,
      revenue: 250000000,
    };

    const updatedMovie = await createMovie(updatedInput);

    // Should have same ID but updated fields
    expect(updatedMovie.id).toEqual(initialMovie.id);
    expect(updatedMovie.tmdb_id).toEqual(12345);
    expect(updatedMovie.title).toEqual('Updated Movie Title');
    expect(updatedMovie.overview).toEqual('Updated movie description');
    expect(updatedMovie.popularity).toEqual(200.50);
    expect(updatedMovie.vote_average).toEqual(8.5);
    expect(updatedMovie.vote_count).toEqual(2500);
    expect(updatedMovie.budget).toEqual(75000000);
    expect(updatedMovie.revenue).toEqual(250000000);
    
    // Verify only one record exists in database
    const allMovies = await db.select()
      .from(moviesTable)
      .where(eq(moviesTable.tmdb_id, 12345))
      .execute();
    
    expect(allMovies).toHaveLength(1);
    expect(allMovies[0].title).toEqual('Updated Movie Title');
  });

  it('should handle numeric conversions correctly during update', async () => {
    // Create initial movie
    await createMovie(testMovieInput);
    
    // Update with different numeric values
    const updatedInput: CreateMovieInput = {
      ...testMovieInput,
      popularity: 999.999,
      vote_average: 9.9,
      budget: 123456789,
      revenue: 987654321,
    };

    const updatedMovie = await createMovie(updatedInput);

    // Verify numeric types and values
    expect(typeof updatedMovie.popularity).toBe('number');
    expect(typeof updatedMovie.vote_average).toBe('number');
    expect(typeof updatedMovie.budget).toBe('number');
    expect(typeof updatedMovie.revenue).toBe('number');
    
    expect(updatedMovie.popularity).toEqual(999.999);
    expect(updatedMovie.vote_average).toEqual(9.9);
    expect(updatedMovie.budget).toEqual(123456789);
    expect(updatedMovie.revenue).toEqual(987654321);
  });
});

describe('syncPopularMovies', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return empty array when no movies exist', async () => {
    const result = await syncPopularMovies(1);
    
    expect(result).toEqual([]);
    expect(Array.isArray(result)).toBe(true);
  });

  it('should return movies with correct pagination', async () => {
    // Create test movies
    const movie1 = await createMovie(testMovieInput);
    const movie2 = await createMovie(minimalMovieInput);
    
    const result = await syncPopularMovies(1);
    
    expect(result).toHaveLength(2);
    expect(result[0].id).toEqual(movie1.id);
    expect(result[1].id).toEqual(movie2.id);
    
    // Verify numeric conversions
    expect(typeof result[0].popularity).toBe('number');
    expect(typeof result[0].vote_average).toBe('number');
    expect(typeof result[1].popularity).toBe('number');
    expect(typeof result[1].vote_average).toBe('number');
  });

  it('should handle pagination correctly', async () => {
    // Create multiple test movies
    for (let i = 0; i < 25; i++) {
      await createMovie({
        ...testMovieInput,
        tmdb_id: 10000 + i,
        title: `Movie ${i}`,
      });
    }
    
    // Test first page
    const page1 = await syncPopularMovies(1);
    expect(page1).toHaveLength(20);
    
    // Test second page
    const page2 = await syncPopularMovies(2);
    expect(page2).toHaveLength(5);
    
    // Verify different results
    expect(page1[0].id).not.toEqual(page2[0].id);
  });

  it('should convert numeric fields correctly for all movies', async () => {
    // Create movies with various numeric values
    await createMovie(testMovieInput);
    await createMovie({
      ...minimalMovieInput,
      tmdb_id: 99999,
      budget: 1000000,
      revenue: 5000000,
    });
    
    const result = await syncPopularMovies(1);
    
    expect(result).toHaveLength(2);
    
    result.forEach(movie => {
      expect(typeof movie.popularity).toBe('number');
      expect(typeof movie.vote_average).toBe('number');
      
      if (movie.budget !== null) {
        expect(typeof movie.budget).toBe('number');
      }
      
      if (movie.revenue !== null) {
        expect(typeof movie.revenue).toBe('number');
      }
    });
  });

  it('should handle page parameter default value', async () => {
    await createMovie(testMovieInput);
    
    // Test without page parameter (should default to 1)
    const result = await syncPopularMovies();
    
    expect(result).toHaveLength(1);
    expect(result[0].tmdb_id).toEqual(12345);
  });
});