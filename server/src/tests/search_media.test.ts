import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { moviesTable, tvSeriesTable, genresTable } from '../db/schema';
import { type SearchQuery, searchQuerySchema } from '../schema';
import { searchMedia } from '../handlers/search_media';

// Test data
const testGenre = {
  id: 28,
  name: 'Action'
};

const testMovie = {
  tmdb_id: 12345,
  title: 'Test Action Movie',
  original_title: 'Test Action Movie Original',
  overview: 'An exciting action movie for testing',
  poster_path: '/poster.jpg',
  backdrop_path: '/backdrop.jpg',
  release_date: '2024-01-15',
  runtime: 120,
  budget: '1000000.00',
  revenue: '5000000.00',
  popularity: '85.5',
  vote_average: '7.8',
  vote_count: 1250,
  adult: false,
  original_language: 'en',
  genre_ids: [28],
  media_type: 'movie' as const
};

const testTvSeries = {
  tmdb_id: 67890,
  title: 'Test Drama Series',
  original_name: 'Test Drama Series Original',
  overview: 'A compelling drama series for testing',
  poster_path: '/tv_poster.jpg',
  backdrop_path: '/tv_backdrop.jpg',
  first_air_date: '2023-03-10',
  last_air_date: '2024-05-20',
  number_of_episodes: 24,
  number_of_seasons: 2,
  status: 'Ended',
  popularity: '92.3',
  vote_average: '8.1',
  vote_count: 980,
  adult: false,
  original_language: 'en',
  genre_ids: [18],
  media_type: 'tv' as const
};

describe('searchMedia', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should search movies by title', async () => {
    // Create test data
    await db.insert(genresTable).values(testGenre).execute();
    await db.insert(moviesTable).values(testMovie).execute();

    const searchQuery: SearchQuery = {
      query: 'Action Movie',
      media_type: 'movie',
      page: 1
    };

    const result = await searchMedia(searchQuery);

    expect(result.results).toHaveLength(1);
    expect(result.results[0].title).toBe('Test Action Movie');
    expect(result.results[0].media_type).toBe('movie');
    expect(typeof result.results[0].popularity).toBe('number');
    expect(result.results[0].popularity).toBe(85.5);
    expect(typeof result.results[0].vote_average).toBe('number');
    expect(result.results[0].vote_average).toBe(7.8);
    expect(result.page).toBe(1);
    expect(result.total_pages).toBe(1);
  });

  it('should search TV series by title', async () => {
    // Create test data
    await db.insert(genresTable).values(testGenre).execute();
    await db.insert(tvSeriesTable).values(testTvSeries).execute();

    const searchQuery: SearchQuery = {
      query: 'Drama Series',
      media_type: 'tv',
      page: 1
    };

    const result = await searchMedia(searchQuery);

    expect(result.results).toHaveLength(1);
    expect(result.results[0].title).toBe('Test Drama Series');
    expect(result.results[0].media_type).toBe('tv');
    expect(typeof result.results[0].popularity).toBe('number');
    expect(result.results[0].popularity).toBe(92.3);
    expect(typeof result.results[0].vote_average).toBe('number');
    expect(result.results[0].vote_average).toBe(8.1);
    expect(result.page).toBe(1);
    expect(result.total_pages).toBe(1);
  });

  it('should search all media types', async () => {
    // Create test data
    await db.insert(genresTable).values(testGenre).execute();
    await db.insert(moviesTable).values(testMovie).execute();
    await db.insert(tvSeriesTable).values(testTvSeries).execute();

    const searchQuery: SearchQuery = {
      query: 'Test',
      media_type: 'all',
      page: 1
    };

    const result = await searchMedia(searchQuery);

    expect(result.results).toHaveLength(2);
    expect(result.page).toBe(1);
    expect(result.total_pages).toBe(1);
    
    // Should be sorted by popularity (descending)
    expect(result.results[0].popularity).toBeGreaterThan(result.results[1].popularity);
    expect(result.results[0].title).toBe('Test Drama Series'); // Higher popularity
    expect(result.results[1].title).toBe('Test Action Movie');
  });

  it('should search by original title', async () => {
    await db.insert(genresTable).values(testGenre).execute();
    await db.insert(moviesTable).values(testMovie).execute();

    const searchQuery: SearchQuery = {
      query: 'Original',
      media_type: 'movie',
      page: 1
    };

    const result = await searchMedia(searchQuery);

    expect(result.results).toHaveLength(1);
    expect(result.results[0].title).toBe('Test Action Movie');
  });

  it('should search by overview content', async () => {
    await db.insert(genresTable).values(testGenre).execute();
    await db.insert(tvSeriesTable).values(testTvSeries).execute();

    const searchQuery: SearchQuery = {
      query: 'compelling',
      media_type: 'tv',
      page: 1
    };

    const result = await searchMedia(searchQuery);

    expect(result.results).toHaveLength(1);
    expect(result.results[0].title).toBe('Test Drama Series');
  });

  it('should handle case-insensitive search', async () => {
    await db.insert(genresTable).values(testGenre).execute();
    await db.insert(moviesTable).values(testMovie).execute();

    const searchQuery: SearchQuery = {
      query: 'ACTION movie',
      media_type: 'movie',
      page: 1
    };

    const result = await searchMedia(searchQuery);

    expect(result.results).toHaveLength(1);
    expect(result.results[0].title).toBe('Test Action Movie');
  });

  it('should return empty results for no matches', async () => {
    await db.insert(genresTable).values(testGenre).execute();

    const searchQuery: SearchQuery = {
      query: 'Nonexistent Movie',
      media_type: 'all',
      page: 1
    };

    const result = await searchMedia(searchQuery);

    expect(result.results).toHaveLength(0);
    expect(result.page).toBe(1);
    expect(result.total_pages).toBe(0);
  });

  it('should handle pagination correctly', async () => {
    // Create multiple test movies
    await db.insert(genresTable).values(testGenre).execute();
    
    const movies = [];
    for (let i = 1; i <= 25; i++) {
      movies.push({
        ...testMovie,
        tmdb_id: 12345 + i,
        title: `Test Movie ${i}`,
        popularity: (50 + i).toString(),
      });
    }
    
    await db.insert(moviesTable).values(movies).execute();

    // Test first page
    const page1Query: SearchQuery = {
      query: 'Test Movie',
      media_type: 'movie',
      page: 1
    };

    const page1Result = await searchMedia(page1Query);

    expect(page1Result.results).toHaveLength(20); // Should limit to 20 per page
    expect(page1Result.page).toBe(1);
    expect(page1Result.total_pages).toBe(2); // 25 movies / 20 per page = 2 pages

    // Test second page
    const page2Query: SearchQuery = {
      query: 'Test Movie',
      media_type: 'movie',
      page: 2
    };

    const page2Result = await searchMedia(page2Query);

    expect(page2Result.results).toHaveLength(5); // Remaining 5 movies
    expect(page2Result.page).toBe(2);
    expect(page2Result.total_pages).toBe(2);
  });

  it('should use default values for optional parameters', async () => {
    await db.insert(genresTable).values(testGenre).execute();
    await db.insert(moviesTable).values(testMovie).execute();
    await db.insert(tvSeriesTable).values(testTvSeries).execute();

    // Test Zod schema parsing with defaults
    const rawInput = { query: 'Test' }; // Missing optional fields
    const parsedQuery = searchQuerySchema.parse(rawInput); // Zod applies defaults

    expect(parsedQuery.media_type).toBe('all'); // Should have default
    expect(parsedQuery.page).toBe(1); // Should have default

    const result = await searchMedia(parsedQuery);

    expect(result.results).toHaveLength(2);
    expect(result.page).toBe(1);
    expect(result.total_pages).toBe(1);
  });

  it('should handle numeric conversions properly', async () => {
    await db.insert(genresTable).values(testGenre).execute();
    await db.insert(moviesTable).values(testMovie).execute();

    const searchQuery: SearchQuery = {
      query: 'Action',
      media_type: 'movie',
      page: 1
    };

    const result = await searchMedia(searchQuery);

    expect(result.results).toHaveLength(1);
    const movie = result.results[0];
    
    // Verify all numeric fields are properly converted
    expect(typeof movie.popularity).toBe('number');
    expect(typeof movie.vote_average).toBe('number');
    expect(typeof movie.vote_count).toBe('number');
    
    if ('budget' in movie && movie.budget !== null) {
      expect(typeof movie.budget).toBe('number');
    }
    if ('revenue' in movie && movie.revenue !== null) {
      expect(typeof movie.revenue).toBe('number');
    }
  });
});