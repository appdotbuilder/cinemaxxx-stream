import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { moviesTable } from '../db/schema';
import { getActionMovies } from '../handlers/get_action_movies';
import { type CreateMovieInput } from '../schema';

// Test data with action movies (genre ID 28)
const actionMovie1: CreateMovieInput = {
  tmdb_id: 550,
  title: 'Fight Club',
  original_title: 'Fight Club',
  overview: 'An insomniac office worker seeks a new way to live.',
  poster_path: '/fight_club.jpg',
  backdrop_path: '/fight_club_bg.jpg',
  release_date: '1999-10-15',
  genre_ids: [18, 28], // Drama and Action
  popularity: 85.5,
  vote_average: 8.4,
  vote_count: 22000,
  adult: false,
  original_language: 'en',
  runtime: 139,
  budget: 63000000,
  revenue: 100853753
};

const actionMovie2: CreateMovieInput = {
  tmdb_id: 299536,
  title: 'Avengers: Infinity War',
  original_title: 'Avengers: Infinity War',
  overview: 'The Avengers must stop Thanos.',
  poster_path: '/avengers.jpg',
  backdrop_path: '/avengers_bg.jpg',
  release_date: '2018-04-25',
  genre_ids: [28, 12, 878], // Action, Adventure, Sci-Fi
  popularity: 95.2,
  vote_average: 8.3,
  vote_count: 18500,
  adult: false,
  original_language: 'en',
  runtime: 149,
  budget: 321000000,
  revenue: 2048359754
};

const dramaMovie: CreateMovieInput = {
  tmdb_id: 13,
  title: 'Forrest Gump',
  original_title: 'Forrest Gump',
  overview: 'Life is like a box of chocolates.',
  poster_path: '/forrest.jpg',
  backdrop_path: '/forrest_bg.jpg',
  release_date: '1994-07-06',
  genre_ids: [18, 10749], // Drama and Romance (no action)
  popularity: 45.8,
  vote_average: 8.8,
  vote_count: 25000,
  adult: false,
  original_language: 'en',
  runtime: 142,
  budget: 55000000,
  revenue: 677945399
};

describe('getActionMovies', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return empty results when no action movies exist', async () => {
    const result = await getActionMovies(1);

    expect(result.results).toHaveLength(0);
    expect(result.total_pages).toBe(0);
    expect(result.page).toBe(1);
  });

  it('should return action movies only', async () => {
    // Create test movies
    await db.insert(moviesTable).values([
      {
        tmdb_id: actionMovie1.tmdb_id,
        title: actionMovie1.title,
        original_title: actionMovie1.original_title,
        overview: actionMovie1.overview,
        poster_path: actionMovie1.poster_path,
        backdrop_path: actionMovie1.backdrop_path,
        release_date: actionMovie1.release_date,
        genre_ids: actionMovie1.genre_ids,
        popularity: actionMovie1.popularity.toString(),
        vote_average: actionMovie1.vote_average.toString(),
        vote_count: actionMovie1.vote_count,
        adult: actionMovie1.adult,
        original_language: actionMovie1.original_language,
        runtime: actionMovie1.runtime,
        budget: actionMovie1.budget?.toString(),
        revenue: actionMovie1.revenue?.toString()
      },
      {
        tmdb_id: actionMovie2.tmdb_id,
        title: actionMovie2.title,
        original_title: actionMovie2.original_title,
        overview: actionMovie2.overview,
        poster_path: actionMovie2.poster_path,
        backdrop_path: actionMovie2.backdrop_path,
        release_date: actionMovie2.release_date,
        genre_ids: actionMovie2.genre_ids,
        popularity: actionMovie2.popularity.toString(),
        vote_average: actionMovie2.vote_average.toString(),
        vote_count: actionMovie2.vote_count,
        adult: actionMovie2.adult,
        original_language: actionMovie2.original_language,
        runtime: actionMovie2.runtime,
        budget: actionMovie2.budget?.toString(),
        revenue: actionMovie2.revenue?.toString()
      },
      {
        tmdb_id: dramaMovie.tmdb_id,
        title: dramaMovie.title,
        original_title: dramaMovie.original_title,
        overview: dramaMovie.overview,
        poster_path: dramaMovie.poster_path,
        backdrop_path: dramaMovie.backdrop_path,
        release_date: dramaMovie.release_date,
        genre_ids: dramaMovie.genre_ids,
        popularity: dramaMovie.popularity.toString(),
        vote_average: dramaMovie.vote_average.toString(),
        vote_count: dramaMovie.vote_count,
        adult: dramaMovie.adult,
        original_language: dramaMovie.original_language,
        runtime: dramaMovie.runtime,
        budget: dramaMovie.budget?.toString(),
        revenue: dramaMovie.revenue?.toString()
      }
    ]).execute();

    const result = await getActionMovies(1);

    // Should return only action movies (2 out of 3)
    expect(result.results).toHaveLength(2);
    expect(result.page).toBe(1);
    expect(result.total_pages).toBe(1);

    // Verify returned movies are action movies
    const movieTitles = result.results.map(movie => movie.title);
    expect(movieTitles).toContain('Fight Club');
    expect(movieTitles).toContain('Avengers: Infinity War');
    expect(movieTitles).not.toContain('Forrest Gump');

    // Verify numeric conversions
    result.results.forEach(movie => {
      expect(typeof movie.popularity).toBe('number');
      expect(typeof movie.vote_average).toBe('number');
      expect(movie.budget === null || typeof movie.budget === 'number').toBe(true);
      expect(movie.revenue === null || typeof movie.revenue === 'number').toBe(true);
    });
  });

  it('should order results by popularity descending', async () => {
    // Create movies with different popularity scores
    await db.insert(moviesTable).values([
      {
        tmdb_id: actionMovie1.tmdb_id,
        title: actionMovie1.title,
        original_title: actionMovie1.original_title,
        overview: actionMovie1.overview,
        poster_path: actionMovie1.poster_path,
        backdrop_path: actionMovie1.backdrop_path,
        release_date: actionMovie1.release_date,
        genre_ids: actionMovie1.genre_ids,
        popularity: actionMovie1.popularity.toString(), // 85.5
        vote_average: actionMovie1.vote_average.toString(),
        vote_count: actionMovie1.vote_count,
        adult: actionMovie1.adult,
        original_language: actionMovie1.original_language,
        runtime: actionMovie1.runtime,
        budget: actionMovie1.budget?.toString(),
        revenue: actionMovie1.revenue?.toString()
      },
      {
        tmdb_id: actionMovie2.tmdb_id,
        title: actionMovie2.title,
        original_title: actionMovie2.original_title,
        overview: actionMovie2.overview,
        poster_path: actionMovie2.poster_path,
        backdrop_path: actionMovie2.backdrop_path,
        release_date: actionMovie2.release_date,
        genre_ids: actionMovie2.genre_ids,
        popularity: actionMovie2.popularity.toString(), // 95.2
        vote_average: actionMovie2.vote_average.toString(),
        vote_count: actionMovie2.vote_count,
        adult: actionMovie2.adult,
        original_language: actionMovie2.original_language,
        runtime: actionMovie2.runtime,
        budget: actionMovie2.budget?.toString(),
        revenue: actionMovie2.revenue?.toString()
      }
    ]).execute();

    const result = await getActionMovies(1);

    expect(result.results).toHaveLength(2);
    // Higher popularity should come first
    expect(result.results[0].title).toBe('Avengers: Infinity War');
    expect(result.results[1].title).toBe('Fight Club');
    expect(result.results[0].popularity).toBeGreaterThan(result.results[1].popularity);
  });

  it('should handle pagination correctly', async () => {
    // Create 25 action movies to test pagination
    const actionMovies = Array.from({ length: 25 }, (_, i) => ({
      tmdb_id: 1000 + i,
      title: `Action Movie ${i + 1}`,
      original_title: `Action Movie ${i + 1}`,
      overview: `Action movie number ${i + 1}`,
      poster_path: `/movie${i}.jpg`,
      backdrop_path: `/bg${i}.jpg`,
      release_date: '2023-01-01',
      genre_ids: [28], // Action only
      popularity: (50 + i).toString(), // Ascending popularity
      vote_average: '7.0',
      vote_count: 1000,
      adult: false,
      original_language: 'en',
      runtime: 120,
      budget: null,
      revenue: null
    }));

    await db.insert(moviesTable).values(actionMovies).execute();

    // Test first page
    const page1 = await getActionMovies(1);
    expect(page1.results).toHaveLength(20); // Default limit
    expect(page1.page).toBe(1);
    expect(page1.total_pages).toBe(2); // 25 movies / 20 per page = 2 pages

    // Test second page
    const page2 = await getActionMovies(2);
    expect(page2.results).toHaveLength(5); // Remaining 5 movies
    expect(page2.page).toBe(2);
    expect(page2.total_pages).toBe(2);

    // Verify no overlap between pages
    const page1Ids = page1.results.map(m => m.tmdb_id);
    const page2Ids = page2.results.map(m => m.tmdb_id);
    const intersection = page1Ids.filter(id => page2Ids.includes(id));
    expect(intersection).toHaveLength(0);
  });

  it('should handle movies with null optional fields', async () => {
    const movieWithNulls: CreateMovieInput = {
      tmdb_id: 999,
      title: 'Minimal Action Movie',
      original_title: 'Minimal Action Movie',
      overview: null,
      poster_path: null,
      backdrop_path: null,
      release_date: null,
      genre_ids: [28], // Action genre
      popularity: 20.5,
      vote_average: 6.5,
      vote_count: 500,
      adult: false,
      original_language: 'en'
    };

    await db.insert(moviesTable).values({
      tmdb_id: movieWithNulls.tmdb_id,
      title: movieWithNulls.title,
      original_title: movieWithNulls.original_title,
      overview: movieWithNulls.overview,
      poster_path: movieWithNulls.poster_path,
      backdrop_path: movieWithNulls.backdrop_path,
      release_date: movieWithNulls.release_date,
      genre_ids: movieWithNulls.genre_ids,
      popularity: movieWithNulls.popularity.toString(),
      vote_average: movieWithNulls.vote_average.toString(),
      vote_count: movieWithNulls.vote_count,
      adult: movieWithNulls.adult,
      original_language: movieWithNulls.original_language,
      runtime: null,
      budget: null,
      revenue: null
    }).execute();

    const result = await getActionMovies(1);

    expect(result.results).toHaveLength(1);
    const movie = result.results[0];
    expect(movie.title).toBe('Minimal Action Movie');
    expect(movie.overview).toBeNull();
    expect(movie.poster_path).toBeNull();
    expect(movie.backdrop_path).toBeNull();
    expect(movie.release_date).toBeNull();
    expect(movie.runtime).toBeNull();
    expect(movie.budget).toBeNull();
    expect(movie.revenue).toBeNull();
    expect(movie.media_type).toBe('movie');
  });

  it('should handle default page parameter', async () => {
    await db.insert(moviesTable).values({
      tmdb_id: 1001,
      title: 'Test Action Movie',
      original_title: 'Test Action Movie',
      overview: 'Test movie',
      poster_path: '/test.jpg',
      backdrop_path: '/test_bg.jpg',
      release_date: '2023-01-01',
      genre_ids: [28],
      popularity: '75.0',
      vote_average: '7.5',
      vote_count: 1000,
      adult: false,
      original_language: 'en',
      runtime: 120,
      budget: null,
      revenue: null
    }).execute();

    // Test calling without page parameter (should default to 1)
    const result = await getActionMovies();

    expect(result.results).toHaveLength(1);
    expect(result.page).toBe(1);
    expect(result.total_pages).toBe(1);
  });
});