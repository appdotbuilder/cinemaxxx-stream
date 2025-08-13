import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { genresTable } from '../db/schema';
import { getGenres } from '../handlers/get_genres';

describe('getGenres', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return empty array when no genres exist', async () => {
    const result = await getGenres();
    
    expect(result).toEqual([]);
    expect(Array.isArray(result)).toBe(true);
  });

  it('should return all genres from database', async () => {
    // Insert test genres
    await db.insert(genresTable).values([
      { id: 28, name: 'Action' },
      { id: 35, name: 'Comedy' },
      { id: 18, name: 'Drama' }
    ]).execute();

    const result = await getGenres();

    expect(result).toHaveLength(3);
    expect(result).toEqual([
      { id: 28, name: 'Action' },
      { id: 35, name: 'Comedy' },
      { id: 18, name: 'Drama' }
    ]);
  });

  it('should return genres with correct structure', async () => {
    await db.insert(genresTable).values({
      id: 16, 
      name: 'Animation'
    }).execute();

    const result = await getGenres();

    expect(result).toHaveLength(1);
    const genre = result[0];
    
    expect(genre.id).toBe(16);
    expect(genre.name).toBe('Animation');
    expect(typeof genre.id).toBe('number');
    expect(typeof genre.name).toBe('string');
    
    // Ensure only expected fields are returned
    expect(Object.keys(genre)).toEqual(['id', 'name']);
  });

  it('should handle genres with various names', async () => {
    await db.insert(genresTable).values([
      { id: 99, name: 'Sci-Fi & Fantasy' },
      { id: 100, name: 'Genre with Special Characters!@#' },
      { id: 101, name: 'A' }, // Single character
      { id: 102, name: 'Very Long Genre Name That Could Be Present' }
    ]).execute();

    const result = await getGenres();

    expect(result).toHaveLength(4);
    expect(result.find(g => g.id === 99)?.name).toBe('Sci-Fi & Fantasy');
    expect(result.find(g => g.id === 100)?.name).toBe('Genre with Special Characters!@#');
    expect(result.find(g => g.id === 101)?.name).toBe('A');
    expect(result.find(g => g.id === 102)?.name).toBe('Very Long Genre Name That Could Be Present');
  });

  it('should handle large number of genres', async () => {
    // Insert 50 test genres
    const genres = Array.from({ length: 50 }, (_, i) => ({
      id: i + 1,
      name: `Genre ${i + 1}`
    }));

    await db.insert(genresTable).values(genres).execute();

    const result = await getGenres();

    expect(result).toHaveLength(50);
    expect(result[0]).toEqual({ id: 1, name: 'Genre 1' });
    expect(result[49]).toEqual({ id: 50, name: 'Genre 50' });
  });
});