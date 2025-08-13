import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { type PopularFilter } from '../schema';
import { getPopularMedia } from '../handlers/get_popular_media';

// Test input data
const movieFilterInput: PopularFilter = {
  media_type: 'movie',
  page: 1,
};

const tvFilterInput: PopularFilter = {
  media_type: 'tv',
  page: 1,
};

// Mock TMDB API responses
const mockMovieResponse = {
  page: 1,
  results: [
    {
      id: 123456,
      title: 'Popular Test Movie',
      original_title: 'Popular Test Movie',
      overview: 'A very popular test movie',
      poster_path: '/test-poster.jpg',
      backdrop_path: '/test-backdrop.jpg',
      release_date: '2024-01-15',
      genre_ids: [28, 12],
      popularity: 1234.567,
      vote_average: 8.5,
      vote_count: 1000,
      adult: false,
      original_language: 'en',
    },
    {
      id: 789012,
      title: 'Another Popular Movie',
      original_title: 'Another Popular Movie',
      overview: 'Another very popular test movie',
      poster_path: '/test-poster-2.jpg',
      backdrop_path: '/test-backdrop-2.jpg',
      release_date: '2024-02-20',
      genre_ids: [16, 35],
      popularity: 987.654,
      vote_average: 7.8,
      vote_count: 750,
      adult: false,
      original_language: 'en',
    }
  ],
  total_pages: 500,
  total_results: 10000,
};

const mockTvResponse = {
  page: 1,
  results: [
    {
      id: 345678,
      name: 'Popular Test TV Show',
      original_name: 'Popular Test TV Show',
      overview: 'A very popular test TV series',
      poster_path: '/test-tv-poster.jpg',
      backdrop_path: '/test-tv-backdrop.jpg',
      first_air_date: '2024-01-10',
      genre_ids: [18, 9648],
      popularity: 2345.123,
      vote_average: 9.1,
      vote_count: 2500,
      adult: false,
      original_language: 'en',
    }
  ],
  total_pages: 300,
  total_results: 6000,
};

// Mock fetch globally
const originalFetch = globalThis.fetch;

// Helper to create proper fetch mock with preconnect method
const createFetchMock = (implementation: (url: string | Request | URL, init?: RequestInit) => Promise<Response>) => {
  const mockFetch = implementation as any;
  mockFetch.preconnect = () => {}; // Add required preconnect method
  return mockFetch;
};

// Helper to create proper Response mock
const createMockResponse = (data: any, status = 200, statusText = 'OK'): Response => {
  return new Response(JSON.stringify(data), {
    status,
    statusText,
    headers: { 'Content-Type': 'application/json' }
  });
};

describe('getPopularMedia', () => {
  beforeEach(async () => {
    await createDB();
  });
  
  afterEach(async () => {
    await resetDB();
    // Restore original fetch
    globalThis.fetch = originalFetch;
  });

  it('should fetch popular movies successfully', async () => {
    // Mock fetch to return movie data
    globalThis.fetch = createFetchMock(async (url: string | Request | URL, init?: RequestInit) => {
      expect(url.toString()).toContain('movie/popular');
      expect(url.toString()).toContain('page=1');
      
      return createMockResponse(mockMovieResponse);
    });

    // Set required environment variable
    process.env['TMDB_API_KEY'] = 'test-api-key';

    const result = await getPopularMedia(movieFilterInput);

    // Validate response structure
    expect(result.results).toHaveLength(2);
    expect(result.total_pages).toBe(500);
    expect(result.page).toBe(1);

    // Validate first movie
    const firstMovie = result.results[0];
    expect(firstMovie.id).toBe(123456);
    expect(firstMovie.tmdb_id).toBe(123456);
    expect(firstMovie.title).toBe('Popular Test Movie');
    expect('original_title' in firstMovie ? firstMovie.original_title : undefined).toBe('Popular Test Movie');
    expect(firstMovie.overview).toBe('A very popular test movie');
    expect(firstMovie.poster_path).toBe('/test-poster.jpg');
    expect(firstMovie.backdrop_path).toBe('/test-backdrop.jpg');
    expect('release_date' in firstMovie ? firstMovie.release_date : undefined).toBe('2024-01-15');
    expect(firstMovie.genre_ids).toEqual([28, 12]);
    expect(firstMovie.popularity).toBe(1234.567);
    expect(firstMovie.vote_average).toBe(8.5);
    expect(firstMovie.vote_count).toBe(1000);
    expect(firstMovie.adult).toBe(false);
    expect(firstMovie.original_language).toBe('en');
    expect(firstMovie.media_type).toBe('movie');
    expect('runtime' in firstMovie ? firstMovie.runtime : undefined).toBe(null);
    expect('budget' in firstMovie ? firstMovie.budget : undefined).toBe(null);
    expect('revenue' in firstMovie ? firstMovie.revenue : undefined).toBe(null);
    expect(firstMovie.created_at).toBeInstanceOf(Date);
    expect(firstMovie.updated_at).toBeInstanceOf(Date);

    // Validate second movie
    const secondMovie = result.results[1];
    expect(secondMovie.id).toBe(789012);
    expect(secondMovie.title).toBe('Another Popular Movie');
    expect(secondMovie.popularity).toBe(987.654);
    expect(secondMovie.vote_average).toBe(7.8);
    expect(secondMovie.media_type).toBe('movie');
  });

  it('should fetch popular TV series successfully', async () => {
    // Mock fetch to return TV data
    globalThis.fetch = createFetchMock(async (url: string | Request | URL, init?: RequestInit) => {
      expect(url.toString()).toContain('tv/popular');
      expect(url.toString()).toContain('page=1');
      
      return createMockResponse(mockTvResponse);
    });

    // Set required environment variable
    process.env['TMDB_API_KEY'] = 'test-api-key';

    const result = await getPopularMedia(tvFilterInput);

    // Validate response structure
    expect(result.results).toHaveLength(1);
    expect(result.total_pages).toBe(300);
    expect(result.page).toBe(1);

    // Validate TV series
    const tvSeries = result.results[0];
    expect(tvSeries.id).toBe(345678);
    expect(tvSeries.tmdb_id).toBe(345678);
    expect(tvSeries.title).toBe('Popular Test TV Show');
    expect('original_name' in tvSeries ? tvSeries.original_name : undefined).toBe('Popular Test TV Show');
    expect(tvSeries.overview).toBe('A very popular test TV series');
    expect(tvSeries.poster_path).toBe('/test-tv-poster.jpg');
    expect(tvSeries.backdrop_path).toBe('/test-tv-backdrop.jpg');
    expect('first_air_date' in tvSeries ? tvSeries.first_air_date : undefined).toBe('2024-01-10');
    expect(tvSeries.genre_ids).toEqual([18, 9648]);
    expect(tvSeries.popularity).toBe(2345.123);
    expect(tvSeries.vote_average).toBe(9.1);
    expect(tvSeries.vote_count).toBe(2500);
    expect(tvSeries.adult).toBe(false);
    expect(tvSeries.original_language).toBe('en');
    expect(tvSeries.media_type).toBe('tv');
    expect('last_air_date' in tvSeries ? tvSeries.last_air_date : undefined).toBe(null);
    expect('number_of_episodes' in tvSeries ? tvSeries.number_of_episodes : undefined).toBe(null);
    expect('number_of_seasons' in tvSeries ? tvSeries.number_of_seasons : undefined).toBe(null);
    expect('status' in tvSeries ? tvSeries.status : undefined).toBe(null);
    expect(tvSeries.created_at).toBeInstanceOf(Date);
    expect(tvSeries.updated_at).toBeInstanceOf(Date);
  });

  it('should handle pagination correctly', async () => {
    const pageInput: PopularFilter = {
      media_type: 'movie',
      page: 3,
    };

    globalThis.fetch = createFetchMock(async (url: string | Request | URL, init?: RequestInit) => {
      expect(url.toString()).toContain('page=3');
      
      return createMockResponse({
        ...mockMovieResponse,
        page: 3,
      });
    });

    process.env['TMDB_API_KEY'] = 'test-api-key';

    const result = await getPopularMedia(pageInput);
    expect(result.page).toBe(3);
  });

  it('should use default page value when not provided', async () => {
    // Create input without page - Zod will apply default
    const inputWithDefaultPage = { media_type: 'movie' as const } as PopularFilter;

    globalThis.fetch = createFetchMock(async (url: string | Request | URL, init?: RequestInit) => {
      expect(url.toString()).toContain('page=1');
      
      return createMockResponse(mockMovieResponse);
    });

    process.env['TMDB_API_KEY'] = 'test-api-key';

    const result = await getPopularMedia(inputWithDefaultPage);
    expect(result.page).toBe(1);
  });

  it('should throw error when TMDB_API_KEY is missing', async () => {
    // Remove API key
    delete process.env['TMDB_API_KEY'];

    await expect(getPopularMedia(movieFilterInput)).rejects.toThrow(/TMDB_API_KEY environment variable is required/i);
  });

  it('should throw error when TMDB API returns error status', async () => {
    process.env['TMDB_API_KEY'] = 'test-api-key';

    globalThis.fetch = createFetchMock(async (url: string | Request | URL, init?: RequestInit) => {
      return createMockResponse('Not Found', 404, 'Not Found');
    });

    await expect(getPopularMedia(movieFilterInput)).rejects.toThrow(/TMDB API request failed: 404 Not Found/i);
  });

  it('should throw error when TMDB API returns invalid data', async () => {
    process.env['TMDB_API_KEY'] = 'test-api-key';

    globalThis.fetch = createFetchMock(async (url: string | Request | URL, init?: RequestInit) => {
      return createMockResponse({
        invalid: 'data structure'
      });
    });

    await expect(getPopularMedia(movieFilterInput)).rejects.toThrow();
  });

  it('should handle network errors gracefully', async () => {
    process.env['TMDB_API_KEY'] = 'test-api-key';

    globalThis.fetch = createFetchMock(async (url: string | Request | URL, init?: RequestInit) => {
      throw new Error('Network error');
    });

    await expect(getPopularMedia(movieFilterInput)).rejects.toThrow(/Network error/i);
  });

  it('should construct correct TMDB API URLs for different media types', async () => {
    process.env['TMDB_API_KEY'] = 'test-api-key';

    // Test movie URL
    globalThis.fetch = createFetchMock(async (url: string | Request | URL, init?: RequestInit) => {
      const urlString = url.toString();
      expect(urlString).toContain('https://api.themoviedb.org/3/movie/popular');
      expect(urlString).toContain('api_key=test-api-key');
      expect(urlString).toContain('page=1');
      
      return createMockResponse(mockMovieResponse);
    });

    await getPopularMedia(movieFilterInput);

    // Test TV URL
    globalThis.fetch = createFetchMock(async (url: string | Request | URL, init?: RequestInit) => {
      const urlString = url.toString();
      expect(urlString).toContain('https://api.themoviedb.org/3/tv/popular');
      expect(urlString).toContain('api_key=test-api-key');
      expect(urlString).toContain('page=1');
      
      return createMockResponse(mockTvResponse);
    });

    await getPopularMedia(tvFilterInput);
  });
});