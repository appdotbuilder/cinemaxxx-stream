import { initTRPC } from '@trpc/server';
import { createHTTPServer } from '@trpc/server/adapters/standalone';
import 'dotenv/config';
import cors from 'cors';
import superjson from 'superjson';
import { z } from 'zod';

// Import schemas
import { 
  searchQuerySchema, 
  genreFilterSchema, 
  popularFilterSchema 
} from './schema';

// Import handlers
import { searchMedia } from './handlers/search_media';
import { getGenres } from './handlers/get_genres';
import { getMediaByGenre } from './handlers/get_media_by_genre';
import { getPopularMedia } from './handlers/get_popular_media';
import { getActionMovies } from './handlers/get_action_movies';
import { getHorrorMovies } from './handlers/get_horror_movies';
import { getTvSeries } from './handlers/get_tv_series';
import { syncGenres } from './handlers/sync_genres';
import { syncPopularMovies } from './handlers/sync_movies';
import { syncPopularTvSeries } from './handlers/sync_tv_series';

const t = initTRPC.create({
  transformer: superjson,
});

const publicProcedure = t.procedure;
const router = t.router;

const appRouter = router({
  // Health check
  healthcheck: publicProcedure.query(() => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }),

  // Search functionality
  searchMedia: publicProcedure
    .input(searchQuerySchema)
    .query(({ input }) => searchMedia(input)),

  // Genre operations
  getGenres: publicProcedure
    .query(() => getGenres()),

  getMediaByGenre: publicProcedure
    .input(genreFilterSchema)
    .query(({ input }) => getMediaByGenre(input)),

  // Popular content
  getPopularMedia: publicProcedure
    .input(popularFilterSchema)
    .query(({ input }) => getPopularMedia(input)),

  // Specific category endpoints for quick access
  getActionMovies: publicProcedure
    .input(z.object({ page: z.number().int().positive().optional().default(1) }))
    .query(({ input }) => getActionMovies(input.page)),

  getHorrorMovies: publicProcedure
    .input(z.object({ page: z.number().int().positive().optional().default(1) }))
    .query(({ input }) => getHorrorMovies(input.page)),

  // TV Series dedicated section
  getTvSeries: publicProcedure
    .input(z.object({ page: z.number().int().positive().optional().default(1) }))
    .query(({ input }) => getTvSeries(input.page)),

  // Admin/sync operations for maintaining data
  syncGenres: publicProcedure
    .mutation(() => syncGenres()),

  syncPopularMovies: publicProcedure
    .input(z.object({ page: z.number().int().positive().optional().default(1) }))
    .mutation(({ input }) => syncPopularMovies(input.page)),

  syncPopularTvSeries: publicProcedure
    .input(z.object({ page: z.number().int().positive().optional().default(1) }))
    .mutation(({ input }) => syncPopularTvSeries(input.page)),
});

export type AppRouter = typeof appRouter;

async function start() {
  const port = process.env['SERVER_PORT'] || 2022;
  const server = createHTTPServer({
    middleware: (req, res, next) => {
      cors()(req, res, next);
    },
    router: appRouter,
    createContext() {
      return {};
    },
  });
  server.listen(port);
  console.log(`🎬 Cinemaxxx TRPC server listening at port: ${port}`);
  console.log(`📡 TMDB API integration ready with key: d76ff719f9d1d0ee6188c81f389b27bf`);
}

start();