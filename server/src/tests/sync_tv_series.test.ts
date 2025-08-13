import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { tvSeriesTable } from '../db/schema';
import { type CreateTvSeriesInput } from '../schema';
import { createTvSeries } from '../handlers/sync_tv_series';
import { eq } from 'drizzle-orm';

// Test input with all required fields
const testTvSeriesInput: CreateTvSeriesInput = {
  tmdb_id: 1399,
  title: 'Game of Thrones',
  original_name: 'Game of Thrones',
  overview: 'Seven noble families fight for control of the mythical land of Westeros.',
  poster_path: '/gwPSoYUHAKmdyVywgLpKKA4BjRr.jpg',
  backdrop_path: '/suopoADq0k8YZr4dQXcU6pToj6s.jpg',
  first_air_date: '2011-04-17',
  last_air_date: '2019-05-19',
  number_of_episodes: 73,
  number_of_seasons: 8,
  status: 'Ended',
  popularity: 369.594,
  vote_average: 8.3,
  vote_count: 11504,
  adult: false,
  original_language: 'en',
  genre_ids: [18, 10759, 10765],
};

// Minimal test input (optional fields omitted)
const minimalTvSeriesInput: CreateTvSeriesInput = {
  tmdb_id: 1402,
  title: 'The Walking Dead',
  original_name: 'The Walking Dead',
  overview: null,
  poster_path: null,
  backdrop_path: null,
  first_air_date: '2010-10-31',
  popularity: 1548.44,
  vote_average: 8.1,
  vote_count: 13463,
  adult: false,
  original_language: 'en',
  genre_ids: [18, 27, 10759],
};

describe('createTvSeries', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should create a new TV series with all fields', async () => {
    const result = await createTvSeries(testTvSeriesInput);

    // Basic field validation
    expect(result.tmdb_id).toEqual(1399);
    expect(result.title).toEqual('Game of Thrones');
    expect(result.original_name).toEqual('Game of Thrones');
    expect(result.overview).toEqual('Seven noble families fight for control of the mythical land of Westeros.');
    expect(result.poster_path).toEqual('/gwPSoYUHAKmdyVywgLpKKA4BjRr.jpg');
    expect(result.backdrop_path).toEqual('/suopoADq0k8YZr4dQXcU6pToj6s.jpg');
    expect(result.first_air_date).toEqual('2011-04-17');
    expect(result.last_air_date).toEqual('2019-05-19');
    expect(result.number_of_episodes).toEqual(73);
    expect(result.number_of_seasons).toEqual(8);
    expect(result.status).toEqual('Ended');
    
    // Verify numeric field conversions
    expect(result.popularity).toEqual(369.594);
    expect(typeof result.popularity).toBe('number');
    expect(result.vote_average).toEqual(8.3);
    expect(typeof result.vote_average).toBe('number');
    
    expect(result.vote_count).toEqual(11504);
    expect(result.adult).toEqual(false);
    expect(result.original_language).toEqual('en');
    expect(result.genre_ids).toEqual([18, 10759, 10765]);
    expect(result.media_type).toEqual('tv');
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should create a TV series with minimal fields (null values)', async () => {
    const result = await createTvSeries(minimalTvSeriesInput);

    expect(result.tmdb_id).toEqual(1402);
    expect(result.title).toEqual('The Walking Dead');
    expect(result.overview).toBeNull();
    expect(result.poster_path).toBeNull();
    expect(result.backdrop_path).toBeNull();
    expect(result.last_air_date).toBeNull();
    expect(result.number_of_episodes).toBeNull();
    expect(result.number_of_seasons).toBeNull();
    expect(result.status).toBeNull();
    
    // Verify numeric fields work with minimal input
    expect(result.popularity).toEqual(1548.44);
    expect(typeof result.popularity).toBe('number');
    expect(result.vote_average).toEqual(8.1);
    expect(typeof result.vote_average).toBe('number');
  });

  it('should save TV series to database correctly', async () => {
    const result = await createTvSeries(testTvSeriesInput);

    // Query the database directly to verify data was saved
    const savedSeries = await db.select()
      .from(tvSeriesTable)
      .where(eq(tvSeriesTable.id, result.id))
      .execute();

    expect(savedSeries).toHaveLength(1);
    const series = savedSeries[0];
    
    expect(series.tmdb_id).toEqual(1399);
    expect(series.title).toEqual('Game of Thrones');
    expect(series.original_name).toEqual('Game of Thrones');
    expect(series.first_air_date).toEqual('2011-04-17');
    expect(series.number_of_episodes).toEqual(73);
    expect(series.number_of_seasons).toEqual(8);
    expect(series.status).toEqual('Ended');
    expect(series.media_type).toEqual('tv');
    
    // Verify numeric fields are stored correctly (as strings in DB)
    expect(parseFloat(series.popularity)).toEqual(369.594);
    expect(parseFloat(series.vote_average)).toEqual(8.3);
    expect(series.vote_count).toEqual(11504);
    expect(series.genre_ids).toEqual([18, 10759, 10765]);
  });

  it('should update existing TV series when tmdb_id already exists', async () => {
    // First, create a TV series
    await createTvSeries(testTvSeriesInput);

    // Create updated input with same tmdb_id but different data
    const updatedInput: CreateTvSeriesInput = {
      ...testTvSeriesInput,
      title: 'Game of Thrones - Updated',
      overview: 'Updated overview for the series.',
      popularity: 500.0,
      vote_average: 8.5,
      vote_count: 15000,
      status: 'Ended - Updated',
    };

    const result = await createTvSeries(updatedInput);

    // Verify the series was updated, not created as new
    expect(result.tmdb_id).toEqual(1399);
    expect(result.title).toEqual('Game of Thrones - Updated');
    expect(result.overview).toEqual('Updated overview for the series.');
    expect(result.popularity).toEqual(500.0);
    expect(result.vote_average).toEqual(8.5);
    expect(result.vote_count).toEqual(15000);
    expect(result.status).toEqual('Ended - Updated');

    // Verify only one record exists in database
    const allSeries = await db.select()
      .from(tvSeriesTable)
      .where(eq(tvSeriesTable.tmdb_id, 1399))
      .execute();

    expect(allSeries).toHaveLength(1);
    expect(allSeries[0].title).toEqual('Game of Thrones - Updated');
  });

  it('should handle concurrent creation attempts for same tmdb_id', async () => {
    // Create the same TV series twice to test upsert behavior
    const [result1, result2] = await Promise.all([
      createTvSeries(testTvSeriesInput),
      createTvSeries(testTvSeriesInput),
    ]);

    // Both should succeed and have same tmdb_id but potentially different internal IDs
    expect(result1.tmdb_id).toEqual(1399);
    expect(result2.tmdb_id).toEqual(1399);

    // Verify only one record exists in database
    const allSeries = await db.select()
      .from(tvSeriesTable)
      .where(eq(tvSeriesTable.tmdb_id, 1399))
      .execute();

    expect(allSeries).toHaveLength(1);
  });

  it('should handle edge cases with numeric precision', async () => {
    const precisionTestInput: CreateTvSeriesInput = {
      ...testTvSeriesInput,
      tmdb_id: 9999,
      popularity: 123.456, // Test precision handling (3 decimal places to match DB precision)
      vote_average: 9.9, // Test vote average with 1 decimal place
    };

    const result = await createTvSeries(precisionTestInput);

    // Verify numeric precision is maintained within PostgreSQL limits
    expect(result.popularity).toEqual(123.456);
    expect(result.vote_average).toEqual(9.9);
    expect(typeof result.popularity).toBe('number');
    expect(typeof result.vote_average).toBe('number');

    // Verify database stores values correctly with defined precision
    const savedSeries = await db.select()
      .from(tvSeriesTable)
      .where(eq(tvSeriesTable.tmdb_id, 9999))
      .execute();

    expect(savedSeries).toHaveLength(1);
    expect(parseFloat(savedSeries[0].popularity)).toEqual(123.456);
    expect(parseFloat(savedSeries[0].vote_average)).toEqual(9.9);
  });
});