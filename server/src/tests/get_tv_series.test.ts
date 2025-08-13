import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { tvSeriesTable } from '../db/schema';
import { type CreateTvSeriesInput } from '../schema';
import { getTvSeries } from '../handlers/get_tv_series';

const testTvSeries1: CreateTvSeriesInput = {
  tmdb_id: 1001,
  title: 'Breaking Bad',
  original_name: 'Breaking Bad',
  overview: 'A high school chemistry teacher turned meth manufacturer',
  poster_path: '/poster1.jpg',
  backdrop_path: '/backdrop1.jpg',
  first_air_date: '2008-01-20',
  last_air_date: '2013-09-29',
  genre_ids: [18, 80],
  popularity: 95.5,
  vote_average: 9.3,
  vote_count: 15000,
  adult: false,
  original_language: 'en',
  number_of_episodes: 62,
  number_of_seasons: 5,
  status: 'Ended'
};

const testTvSeries2: CreateTvSeriesInput = {
  tmdb_id: 1002,
  title: 'Stranger Things',
  original_name: 'Stranger Things',
  overview: 'Supernatural forces terrorize a small town',
  poster_path: '/poster2.jpg',
  backdrop_path: '/backdrop2.jpg',
  first_air_date: '2016-07-15',
  genre_ids: [18, 9648, 10765],
  popularity: 88.2,
  vote_average: 8.7,
  vote_count: 12000,
  adult: false,
  original_language: 'en',
  number_of_episodes: 42,
  number_of_seasons: 4,
  status: 'Returning Series'
};

const testTvSeries3: CreateTvSeriesInput = {
  tmdb_id: 1003,
  title: 'Game of Thrones',
  original_name: 'Game of Thrones',
  overview: 'Epic fantasy drama series',
  poster_path: null,
  backdrop_path: null,
  first_air_date: '2011-04-17',
  last_air_date: '2019-05-19',
  genre_ids: [18, 10759, 10765],
  popularity: 92.1,
  vote_average: 9.2,
  vote_count: 20000,
  adult: false,
  original_language: 'en',
  number_of_episodes: 73,
  number_of_seasons: 8,
  status: 'Ended'
};

describe('getTvSeries', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return empty results when no TV series exist', async () => {
    const result = await getTvSeries();

    expect(result.results).toHaveLength(0);
    expect(result.total_pages).toBe(0);
    expect(result.page).toBe(1);
  });

  it('should return TV series ordered by popularity descending', async () => {
    // Create test TV series with different popularities
    await db.insert(tvSeriesTable).values({
      tmdb_id: testTvSeries1.tmdb_id,
      title: testTvSeries1.title,
      original_name: testTvSeries1.original_name,
      overview: testTvSeries1.overview,
      poster_path: testTvSeries1.poster_path,
      backdrop_path: testTvSeries1.backdrop_path,
      first_air_date: testTvSeries1.first_air_date,
      last_air_date: testTvSeries1.last_air_date,
      genre_ids: testTvSeries1.genre_ids,
      popularity: testTvSeries1.popularity.toString(),
      vote_average: testTvSeries1.vote_average.toString(),
      vote_count: testTvSeries1.vote_count,
      adult: testTvSeries1.adult,
      original_language: testTvSeries1.original_language,
      number_of_episodes: testTvSeries1.number_of_episodes,
      number_of_seasons: testTvSeries1.number_of_seasons,
      status: testTvSeries1.status
    }).execute();

    await db.insert(tvSeriesTable).values({
      tmdb_id: testTvSeries2.tmdb_id,
      title: testTvSeries2.title,
      original_name: testTvSeries2.original_name,
      overview: testTvSeries2.overview,
      poster_path: testTvSeries2.poster_path,
      backdrop_path: testTvSeries2.backdrop_path,
      first_air_date: testTvSeries2.first_air_date,
      genre_ids: testTvSeries2.genre_ids,
      popularity: testTvSeries2.popularity.toString(),
      vote_average: testTvSeries2.vote_average.toString(),
      vote_count: testTvSeries2.vote_count,
      adult: testTvSeries2.adult,
      original_language: testTvSeries2.original_language,
      number_of_episodes: testTvSeries2.number_of_episodes,
      number_of_seasons: testTvSeries2.number_of_seasons,
      status: testTvSeries2.status
    }).execute();

    const result = await getTvSeries();

    expect(result.results).toHaveLength(2);
    expect(result.total_pages).toBe(1);
    expect(result.page).toBe(1);

    // Should be ordered by popularity descending (Breaking Bad: 95.5, Stranger Things: 88.2)
    expect(result.results[0].title).toBe('Breaking Bad');
    expect(result.results[0].popularity).toBe(95.5);
    expect(result.results[1].title).toBe('Stranger Things');
    expect(result.results[1].popularity).toBe(88.2);
  });

  it('should handle numeric conversions correctly', async () => {
    await db.insert(tvSeriesTable).values({
      tmdb_id: testTvSeries1.tmdb_id,
      title: testTvSeries1.title,
      original_name: testTvSeries1.original_name,
      overview: testTvSeries1.overview,
      poster_path: testTvSeries1.poster_path,
      backdrop_path: testTvSeries1.backdrop_path,
      first_air_date: testTvSeries1.first_air_date,
      last_air_date: testTvSeries1.last_air_date,
      genre_ids: testTvSeries1.genre_ids,
      popularity: testTvSeries1.popularity.toString(),
      vote_average: testTvSeries1.vote_average.toString(),
      vote_count: testTvSeries1.vote_count,
      adult: testTvSeries1.adult,
      original_language: testTvSeries1.original_language,
      number_of_episodes: testTvSeries1.number_of_episodes,
      number_of_seasons: testTvSeries1.number_of_seasons,
      status: testTvSeries1.status
    }).execute();

    const result = await getTvSeries();

    expect(result.results).toHaveLength(1);
    const series = result.results[0];

    // Verify numeric conversions
    expect(typeof series.popularity).toBe('number');
    expect(series.popularity).toBe(95.5);
    expect(typeof series.vote_average).toBe('number');
    expect(series.vote_average).toBe(9.3);
    
    // Verify other fields
    expect(series.title).toBe('Breaking Bad');
    expect(series.original_name).toBe('Breaking Bad');
    expect(series.genre_ids).toEqual([18, 80]);
    expect(series.media_type).toBe('tv');
    expect(series.created_at).toBeInstanceOf(Date);
    expect(series.updated_at).toBeInstanceOf(Date);
  });

  it('should handle pagination correctly', async () => {
    // Create 25 TV series to test pagination (default limit is 20)
    const series = [];
    for (let i = 1; i <= 25; i++) {
      series.push({
        tmdb_id: 1000 + i,
        title: `Series ${i}`,
        original_name: `Series ${i}`,
        overview: `Description for series ${i}`,
        poster_path: `/poster${i}.jpg`,
        backdrop_path: `/backdrop${i}.jpg`,
        first_air_date: '2023-01-01',
        genre_ids: [18],
        popularity: (100 - i).toString(), // Decreasing popularity
        vote_average: '8.0',
        vote_count: 1000,
        adult: false,
        original_language: 'en',
        number_of_episodes: 20,
        number_of_seasons: 2,
        status: 'Returning Series'
      });
    }

    await db.insert(tvSeriesTable).values(series).execute();

    // Test first page
    const page1 = await getTvSeries(1);
    expect(page1.results).toHaveLength(20);
    expect(page1.total_pages).toBe(2);
    expect(page1.page).toBe(1);
    expect(page1.results[0].title).toBe('Series 1'); // Highest popularity

    // Test second page
    const page2 = await getTvSeries(2);
    expect(page2.results).toHaveLength(5);
    expect(page2.total_pages).toBe(2);
    expect(page2.page).toBe(2);
    expect(page2.results[0].title).toBe('Series 21');
  });

  it('should handle null/optional fields correctly', async () => {
    await db.insert(tvSeriesTable).values({
      tmdb_id: testTvSeries3.tmdb_id,
      title: testTvSeries3.title,
      original_name: testTvSeries3.original_name,
      overview: testTvSeries3.overview,
      poster_path: testTvSeries3.poster_path, // null
      backdrop_path: testTvSeries3.backdrop_path, // null
      first_air_date: testTvSeries3.first_air_date,
      last_air_date: testTvSeries3.last_air_date,
      genre_ids: testTvSeries3.genre_ids,
      popularity: testTvSeries3.popularity.toString(),
      vote_average: testTvSeries3.vote_average.toString(),
      vote_count: testTvSeries3.vote_count,
      adult: testTvSeries3.adult,
      original_language: testTvSeries3.original_language,
      number_of_episodes: testTvSeries3.number_of_episodes,
      number_of_seasons: testTvSeries3.number_of_seasons,
      status: testTvSeries3.status
    }).execute();

    const result = await getTvSeries();

    expect(result.results).toHaveLength(1);
    const series = result.results[0];

    expect(series.title).toBe('Game of Thrones');
    expect(series.poster_path).toBeNull();
    expect(series.backdrop_path).toBeNull();
    expect(series.last_air_date).toBe('2019-05-19');
    expect(series.number_of_episodes).toBe(73);
    expect(series.number_of_seasons).toBe(8);
    expect(series.status).toBe('Ended');
  });

  it('should handle empty page request correctly', async () => {
    await db.insert(tvSeriesTable).values({
      tmdb_id: testTvSeries1.tmdb_id,
      title: testTvSeries1.title,
      original_name: testTvSeries1.original_name,
      overview: testTvSeries1.overview,
      poster_path: testTvSeries1.poster_path,
      backdrop_path: testTvSeries1.backdrop_path,
      first_air_date: testTvSeries1.first_air_date,
      genre_ids: testTvSeries1.genre_ids,
      popularity: testTvSeries1.popularity.toString(),
      vote_average: testTvSeries1.vote_average.toString(),
      vote_count: testTvSeries1.vote_count,
      adult: testTvSeries1.adult,
      original_language: testTvSeries1.original_language,
      number_of_episodes: testTvSeries1.number_of_episodes,
      number_of_seasons: testTvSeries1.number_of_seasons,
      status: testTvSeries1.status
    }).execute();

    // Request page beyond available data
    const result = await getTvSeries(5);

    expect(result.results).toHaveLength(0);
    expect(result.total_pages).toBe(1);
    expect(result.page).toBe(5);
  });
});