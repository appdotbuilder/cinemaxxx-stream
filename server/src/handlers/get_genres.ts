import { db } from '../db';
import { genresTable } from '../db/schema';
import { type Genre } from '../schema';

export async function getGenres(): Promise<Genre[]> {
  try {
    const results = await db.select()
      .from(genresTable)
      .execute();

    return results.map(genre => ({
      id: genre.id,
      name: genre.name
    }));
  } catch (error) {
    console.error('Failed to fetch genres:', error);
    throw error;
  }
}