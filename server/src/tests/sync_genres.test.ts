import { afterEach, beforeEach, describe, expect, it, spyOn } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { genresTable } from '../db/schema';
import { type CreateGenreInput } from '../schema';
import { createGenre, syncGenres } from '../handlers/sync_genres';
import { eq } from 'drizzle-orm';

// Test input data
const testGenreInput: CreateGenreInput = {
  id: 28,
  name: 'Action'
};

const testGenreInput2: CreateGenreInput = {
  id: 35,
  name: 'Comedy'
};

describe('createGenre', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should create a new genre', async () => {
    const result = await createGenre(testGenreInput);

    expect(result.id).toEqual(28);
    expect(result.name).toEqual('Action');
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should save genre to database', async () => {
    const result = await createGenre(testGenreInput);

    const genres = await db.select()
      .from(genresTable)
      .where(eq(genresTable.id, result.id))
      .execute();

    expect(genres).toHaveLength(1);
    expect(genres[0].id).toEqual(28);
    expect(genres[0].name).toEqual('Action');
    expect(genres[0].created_at).toBeInstanceOf(Date);
    expect(genres[0].updated_at).toBeInstanceOf(Date);
  });

  it('should return existing genre if already exists with same name', async () => {
    // Create initial genre
    const first = await createGenre(testGenreInput);
    
    // Try to create the same genre again
    const second = await createGenre(testGenreInput);

    expect(second.id).toEqual(first.id);
    expect(second.name).toEqual(first.name);
    expect(second.created_at).toEqual(first.created_at);

    // Verify only one record exists in database
    const allGenres = await db.select().from(genresTable).execute();
    expect(allGenres).toHaveLength(1);
  });

  it('should update existing genre if name changed', async () => {
    // Create initial genre
    const initial = await createGenre(testGenreInput);
    const originalUpdatedAt = initial.updated_at;

    // Wait a moment to ensure different timestamp
    await new Promise(resolve => setTimeout(resolve, 10));

    // Update with different name
    const updatedInput = { ...testGenreInput, name: 'Action & Adventure' };
    const updated = await createGenre(updatedInput);

    expect(updated.id).toEqual(initial.id);
    expect(updated.name).toEqual('Action & Adventure');
    expect(updated.created_at).toEqual(initial.created_at);
    expect(updated.updated_at.getTime()).toBeGreaterThan(originalUpdatedAt.getTime());

    // Verify in database
    const genres = await db.select()
      .from(genresTable)
      .where(eq(genresTable.id, testGenreInput.id))
      .execute();

    expect(genres).toHaveLength(1);
    expect(genres[0].name).toEqual('Action & Adventure');
  });

  it('should handle multiple different genres', async () => {
    const genre1 = await createGenre(testGenreInput);
    const genre2 = await createGenre(testGenreInput2);

    expect(genre1.id).toEqual(28);
    expect(genre1.name).toEqual('Action');
    expect(genre2.id).toEqual(35);
    expect(genre2.name).toEqual('Comedy');

    // Verify both exist in database
    const allGenres = await db.select().from(genresTable).execute();
    expect(allGenres).toHaveLength(2);
  });
});

describe('syncGenres', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should handle missing TMDB_API_KEY gracefully', async () => {
    // Mock environment variable
    const originalApiKey = process.env['TMDB_API_KEY'];
    delete process.env['TMDB_API_KEY'];

    const consoleSpy = spyOn(console, 'warn').mockImplementation(() => {});

    const result = await syncGenres();

    expect(result).toEqual([]);
    expect(consoleSpy).toHaveBeenCalledWith('TMDB_API_KEY not configured, skipping external API call');

    // Restore original value
    if (originalApiKey) {
      process.env['TMDB_API_KEY'] = originalApiKey;
    }
    consoleSpy.mockRestore();
  });

  it('should sync genres from mocked TMDB API', async () => {
    // Store original values
    const originalApiKey = process.env['TMDB_API_KEY'];
    const originalFetch = globalThis.fetch;

    // Set API key
    process.env['TMDB_API_KEY'] = 'test-key';

    // Create a mock function that matches Bun's fetch type
    const mockFetch = Object.assign(
      async (input: string | URL | Request): Promise<Response> => {
        const url = typeof input === 'string' ? input : input.toString();
        
        if (url.includes('/genre/movie/list')) {
          return new Response(JSON.stringify({
            genres: [
              { id: 28, name: 'Action' },
              { id: 35, name: 'Comedy' }
            ]
          }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
          });
        } else if (url.includes('/genre/tv/list')) {
          return new Response(JSON.stringify({
            genres: [
              { id: 35, name: 'Comedy' }, // Duplicate to test deduplication
              { id: 18, name: 'Drama' }
            ]
          }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
          });
        }
        throw new Error('Unexpected URL');
      },
      {
        preconnect: () => {}
      }
    );

    // Replace fetch
    globalThis.fetch = mockFetch as any;

    const result = await syncGenres();

    // Should return 3 unique genres (28, 35, 18)
    expect(result).toHaveLength(3);
    
    const genreIds = result.map(g => g.id).sort();
    expect(genreIds).toEqual([18, 28, 35]);

    // Verify genres are saved to database
    const dbGenres = await db.select().from(genresTable).execute();
    expect(dbGenres).toHaveLength(3);

    // Restore environment and fetch
    if (originalApiKey) {
      process.env['TMDB_API_KEY'] = originalApiKey;
    } else {
      delete process.env['TMDB_API_KEY'];
    }
    globalThis.fetch = originalFetch;
  });

  it('should handle TMDB API errors gracefully', async () => {
    // Store original values
    const originalApiKey = process.env['TMDB_API_KEY'];
    const originalFetch = globalThis.fetch;

    // Set API key
    process.env['TMDB_API_KEY'] = 'test-key';

    // Create a mock function that returns errors
    const mockFetch = Object.assign(
      async (): Promise<Response> => {
        return new Response('Not Found', {
          status: 404,
          statusText: 'Not Found'
        });
      },
      {
        preconnect: () => {}
      }
    );

    // Replace fetch
    globalThis.fetch = mockFetch as any;

    const consoleErrorSpy = spyOn(console, 'error').mockImplementation(() => {});

    const result = await syncGenres();

    expect(result).toEqual([]);
    expect(consoleErrorSpy).toHaveBeenCalledTimes(2); // Called for both movie and TV genres
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      expect.stringContaining('Failed to fetch movie genres from TMDB:'),
      expect.any(Error)
    );
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      expect.stringContaining('Failed to fetch tv genres from TMDB:'),
      expect.any(Error)
    );

    // Restore environment and fetch
    if (originalApiKey) {
      process.env['TMDB_API_KEY'] = originalApiKey;
    } else {
      delete process.env['TMDB_API_KEY'];
    }
    globalThis.fetch = originalFetch;
    consoleErrorSpy.mockRestore();
  });

  it('should update existing genres during sync', async () => {
    // Pre-populate with a genre
    await createGenre({ id: 28, name: 'Old Action Name' });

    // Store original values
    const originalApiKey = process.env['TMDB_API_KEY'];
    const originalFetch = globalThis.fetch;

    // Set API key
    process.env['TMDB_API_KEY'] = 'test-key';

    // Create a mock function that returns updated genre
    const mockFetch = Object.assign(
      async (): Promise<Response> => {
        return new Response(JSON.stringify({
          genres: [{ id: 28, name: 'Action' }]
        }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        });
      },
      {
        preconnect: () => {}
      }
    );

    // Replace fetch
    globalThis.fetch = mockFetch as any;

    const result = await syncGenres();

    expect(result).toHaveLength(1);
    expect(result[0].id).toEqual(28);
    expect(result[0].name).toEqual('Action'); // Updated name

    // Verify in database
    const dbGenre = await db.select()
      .from(genresTable)
      .where(eq(genresTable.id, 28))
      .execute();

    expect(dbGenre[0].name).toEqual('Action');

    // Restore environment and fetch
    if (originalApiKey) {
      process.env['TMDB_API_KEY'] = originalApiKey;
    } else {
      delete process.env['TMDB_API_KEY'];
    }
    globalThis.fetch = originalFetch;
  });
});