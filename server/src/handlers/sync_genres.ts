import { db } from '../db';
import { genresTable, type Genre } from '../db/schema';
import { type CreateGenreInput } from '../schema';
import { eq } from 'drizzle-orm';

// TMDB API configuration
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

interface TmdbGenreResponse {
  genres: Array<{
    id: number;
    name: string;
  }>;
}

async function fetchTmdbGenres(mediaType: 'movie' | 'tv'): Promise<Array<{ id: number; name: string }>> {
  const TMDB_API_KEY = process.env['TMDB_API_KEY'];
  if (!TMDB_API_KEY) {
    console.warn('TMDB_API_KEY not configured, skipping external API call');
    return [];
  }

  try {
    const response = await fetch(`${TMDB_BASE_URL}/genre/${mediaType}/list?api_key=${TMDB_API_KEY}`);
    
    if (!response.ok) {
      throw new Error(`TMDB API request failed: ${response.status} ${response.statusText}`);
    }

    const data = await response.json() as TmdbGenreResponse;
    return data.genres;
  } catch (error) {
    console.error(`Failed to fetch ${mediaType} genres from TMDB:`, error);
    return [];
  }
}

export async function syncGenres(): Promise<Genre[]> {
  try {
    // Fetch genres from TMDB for both movies and TV shows
    const [movieGenres, tvGenres] = await Promise.all([
      fetchTmdbGenres('movie'),
      fetchTmdbGenres('tv')
    ]);

    // Combine and deduplicate genres by ID
    const allGenres = [...movieGenres, ...tvGenres];
    const uniqueGenres = Array.from(
      new Map(allGenres.map(genre => [genre.id, genre])).values()
    );

    // Sync each genre with the database
    const syncedGenres: Genre[] = [];
    for (const genreData of uniqueGenres) {
      const genre = await createGenre({
        id: genreData.id,
        name: genreData.name
      });
      syncedGenres.push(genre);
    }

    console.log(`Synced ${syncedGenres.length} genres from TMDB`);
    return syncedGenres;
  } catch (error) {
    console.error('Genre synchronization failed:', error);
    throw error;
  }
}

export async function createGenre(input: CreateGenreInput): Promise<Genre> {
  try {
    // Check if genre already exists
    const existing = await db.select()
      .from(genresTable)
      .where(eq(genresTable.id, input.id))
      .execute();

    if (existing.length > 0) {
      // Update existing genre if name changed
      const existingGenre = existing[0];
      if (existingGenre.name !== input.name) {
        const updated = await db.update(genresTable)
          .set({
            name: input.name,
            updated_at: new Date()
          })
          .where(eq(genresTable.id, input.id))
          .returning()
          .execute();

        return updated[0];
      }
      return existingGenre;
    }

    // Create new genre
    const result = await db.insert(genresTable)
      .values({
        id: input.id,
        name: input.name
      })
      .returning()
      .execute();

    return result[0];
  } catch (error) {
    console.error('Genre creation failed:', error);
    throw error;
  }
}