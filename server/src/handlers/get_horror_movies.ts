import { type Media } from '../schema';

export async function getHorrorMovies(page: number = 1): Promise<{ results: Media[], total_pages: number, page: number }> {
    // This is a placeholder declaration! Real code should be implemented here.
    // The goal of this handler is to fetch Horror movies specifically.
    // Horror genre typically has ID 27 in TMDB.
    // Should fetch from TMDB API and optionally cache popular horror movies.
    return Promise.resolve({
        results: [],
        total_pages: 0,
        page
    });
}