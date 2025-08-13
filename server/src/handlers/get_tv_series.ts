import { type TvSeries } from '../schema';

export async function getTvSeries(page: number = 1): Promise<{ results: TvSeries[], total_pages: number, page: number }> {
    // This is a placeholder declaration! Real code should be implemented here.
    // The goal of this handler is to fetch TV series from the database and TMDB API.
    // Should provide popular TV series with pagination support.
    return Promise.resolve({
        results: [],
        total_pages: 0,
        page
    });
}