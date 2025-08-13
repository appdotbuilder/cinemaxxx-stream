import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { moviesTable } from '../db/schema';
import { type CreateMovieInput } from '../schema';
import { getHorrorMovies } from '../handlers/get_horror_movies';

// Test horror movie data
const horrorMovie1: CreateMovieInput = {
  tmdb_id: 12345,
  title: 'Horror Movie 1',
  original_title: 'Horror Movie 1',
  overview: 'A scary horror movie',
  poster_path: '/horror1.jpg',
  backdrop_path: '/horror1_backdrop.jpg',
  release_date: '2023-10-31',
  genre_ids: [27, 18], // Horror (27) + Drama (18)
  popularity: 85.5,
  vote_average: 7.2,
  vote_count: 1500,
  adult: false,
  original_language: 'en',
  runtime: 120,
  budget: 5000000,
  revenue: 25000000
};

const horrorMovie2: CreateMovieInput = {
  tmdb_id: 12346,
  title: 'Horror Movie 2',
  original_title: 'Horror Movie 2',
  overview: 'Another scary horror movie',
  poster_path: '/horror2.jpg',
  backdrop_path: '/horror2_backdrop.jpg',
  release_date: '2023-09-15',
  genre_ids: [27, 53], // Horror (27) + Thriller (53)
  popularity: 92.3,
  vote_average: 8.1,
  vote_count: 2200,
  adult: false,
  original_language: 'en',
  runtime: 105,
  budget: 8000000,
  revenue: 40000000
};

const nonHorrorMovie: CreateMovieInput = {
  tmdb_id: 12347,
  title: 'Comedy Movie',
  original_title: 'Comedy Movie',
  overview: 'A funny comedy movie',
  poster_path: '/comedy.jpg',
  backdrop_path: '/comedy_backdrop.jpg',
  release_date: '2023-08-20',
  genre_ids: [35, 18], // Comedy (35) + Drama (18) - NO Horror (27)
  popularity: 75.1,
  vote_average: 6.8,
  vote_count: 800,
  adult: false,
  original_language: 'en',
  runtime: 95,
  budget: 3000000,
  revenue: 15000000
};

describe('getHorrorMovies', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return horror movies only', async () => {
    // Create test movies
    await db.insert(moviesTable).values([
      {
        ...horrorMovie1,
        popularity: horrorMovie1.popularity.toString(),
        vote_average: horrorMovie1.vote_average.toString(),
        budget: horrorMovie1.budget?.toString(),
        revenue: horrorMovie1.revenue?.toString()
      },
      {
        ...horrorMovie2,
        popularity: horrorMovie2.popularity.toString(),
        vote_average: horrorMovie2.vote_average.toString(),
        budget: horrorMovie2.budget?.toString(),
        revenue: horrorMovie2.revenue?.toString()
      },
      {
        ...nonHorrorMovie,
        popularity: nonHorrorMovie.popularity.toString(),
        vote_average: nonHorrorMovie.vote_average.toString(),
        budget: nonHorrorMovie.budget?.toString(),
        revenue: nonHorrorMovie.revenue?.toString()
      }
    ]).execute();

    const result = await getHorrorMovies(1);

    // Should return only horror movies (2 movies)
    expect(result.results).toHaveLength(2);
    expect(result.page).toBe(1);
    expect(result.total_pages).toBe(1);

    // Verify all returned movies have horror genre ID (27)
    result.results.forEach(movie => {
      expect(movie.genre_ids).toContain(27);
      expect(typeof movie.popularity).toBe('number');
      expect(typeof movie.vote_average).toBe('number');
      expect(movie.media_type).toBe('movie');
    });

    // Verify specific movies are returned
    const titles = result.results.map(movie => movie.title);
    expect(titles).toContain('Horror Movie 1');
    expect(titles).toContain('Horror Movie 2');
    expect(titles).not.toContain('Comedy Movie');
  });

  it('should order movies by popularity descending', async () => {
    // Create movies with different popularity scores
    await db.insert(moviesTable).values([
      {
        ...horrorMovie1,
        popularity: '85.5', // Lower popularity
        vote_average: horrorMovie1.vote_average.toString(),
        budget: horrorMovie1.budget?.toString(),
        revenue: horrorMovie1.revenue?.toString()
      },
      {
        ...horrorMovie2,
        popularity: '92.3', // Higher popularity
        vote_average: horrorMovie2.vote_average.toString(),
        budget: horrorMovie2.budget?.toString(),
        revenue: horrorMovie2.revenue?.toString()
      }
    ]).execute();

    const result = await getHorrorMovies(1);

    expect(result.results).toHaveLength(2);
    // First movie should have higher popularity
    expect(result.results[0].popularity).toBe(92.3);
    expect(result.results[0].title).toBe('Horror Movie 2');
    expect(result.results[1].popularity).toBe(85.5);
    expect(result.results[1].title).toBe('Horror Movie 1');
  });

  it('should handle pagination correctly', async () => {
    // Create 25 horror movies (more than one page of 20)
    const movies = Array.from({ length: 25 }, (_, index) => ({
      tmdb_id: 20000 + index,
      title: `Horror Movie ${index + 1}`,
      original_title: `Horror Movie ${index + 1}`,
      overview: `Horror movie number ${index + 1}`,
      poster_path: `/horror${index + 1}.jpg`,
      backdrop_path: `/horror${index + 1}_backdrop.jpg`,
      release_date: '2023-10-31',
      genre_ids: [27],
      popularity: (100 - index).toString(), // Decreasing popularity
      vote_average: '7.0',
      vote_count: 1000,
      adult: false,
      original_language: 'en',
      runtime: 120,
      budget: null,
      revenue: null
    }));

    await db.insert(moviesTable).values(movies).execute();

    // Test first page
    const page1 = await getHorrorMovies(1);
    expect(page1.results).toHaveLength(20);
    expect(page1.page).toBe(1);
    expect(page1.total_pages).toBe(2);

    // Test second page
    const page2 = await getHorrorMovies(2);
    expect(page2.results).toHaveLength(5); // Remaining 5 movies
    expect(page2.page).toBe(2);
    expect(page2.total_pages).toBe(2);

    // Verify pagination ordering (popularity descending)
    expect(page1.results[0].popularity).toBe(100);
    expect(page1.results[19].popularity).toBe(81);
    expect(page2.results[0].popularity).toBe(80);
    expect(page2.results[4].popularity).toBe(76);
  });

  it('should convert numeric fields correctly', async () => {
    await db.insert(moviesTable).values({
      ...horrorMovie1,
      popularity: horrorMovie1.popularity.toString(),
      vote_average: horrorMovie1.vote_average.toString(),
      budget: horrorMovie1.budget?.toString(),
      revenue: horrorMovie1.revenue?.toString()
    }).execute();

    const result = await getHorrorMovies(1);

    expect(result.results).toHaveLength(1);
    const movie = result.results[0];

    // Verify numeric conversions
    expect(typeof movie.popularity).toBe('number');
    expect(movie.popularity).toBe(85.5);
    expect(typeof movie.vote_average).toBe('number');
    expect(movie.vote_average).toBe(7.2);
    expect(typeof movie.budget).toBe('number');
    expect(movie.budget).toBe(5000000);
    expect(typeof movie.revenue).toBe('number');
    expect(movie.revenue).toBe(25000000);
  });

  it('should handle empty results correctly', async () => {
    // Create only non-horror movies
    await db.insert(moviesTable).values({
      ...nonHorrorMovie,
      popularity: nonHorrorMovie.popularity.toString(),
      vote_average: nonHorrorMovie.vote_average.toString(),
      budget: nonHorrorMovie.budget?.toString(),
      revenue: nonHorrorMovie.revenue?.toString()
    }).execute();

    const result = await getHorrorMovies(1);

    expect(result.results).toHaveLength(0);
    expect(result.page).toBe(1);
    expect(result.total_pages).toBe(0);
  });

  it('should handle movies with null budget and revenue', async () => {
    await db.insert(moviesTable).values({
      ...horrorMovie1,
      popularity: horrorMovie1.popularity.toString(),
      vote_average: horrorMovie1.vote_average.toString(),
      budget: null, // Null budget
      revenue: null, // Null revenue
      runtime: horrorMovie1.runtime
    }).execute();

    const result = await getHorrorMovies(1);

    expect(result.results).toHaveLength(1);
    const movie = result.results[0];

    expect(movie.budget).toBeNull();
    expect(movie.revenue).toBeNull();
    expect(typeof movie.popularity).toBe('number');
    expect(typeof movie.vote_average).toBe('number');
  });

  it('should handle movies with multiple genres including horror', async () => {
    const multiGenreMovie: CreateMovieInput = {
      tmdb_id: 12348,
      title: 'Horror Action Movie',
      original_title: 'Horror Action Movie',
      overview: 'A horror movie with action elements',
      poster_path: '/horror_action.jpg',
      backdrop_path: '/horror_action_backdrop.jpg',
      release_date: '2023-11-01',
      genre_ids: [27, 28, 53], // Horror (27) + Action (28) + Thriller (53)
      popularity: 88.7,
      vote_average: 7.5,
      vote_count: 1800,
      adult: false,
      original_language: 'en'
    };

    await db.insert(moviesTable).values({
      ...multiGenreMovie,
      popularity: multiGenreMovie.popularity.toString(),
      vote_average: multiGenreMovie.vote_average.toString(),
      budget: null,
      revenue: null
    }).execute();

    const result = await getHorrorMovies(1);

    expect(result.results).toHaveLength(1);
    const movie = result.results[0];

    expect(movie.title).toBe('Horror Action Movie');
    expect(movie.genre_ids).toEqual([27, 28, 53]);
    expect(movie.genre_ids).toContain(27); // Contains horror
  });
});