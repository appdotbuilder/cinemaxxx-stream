import { useState, useEffect, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { SearchIcon, PlayIcon, StarIcon, CalendarIcon, TvIcon, FilmIcon } from 'lucide-react';
import { trpc } from '@/utils/trpc';
import type { Media, Genre, SearchQuery } from '../../server/src/schema';
import { MediaGrid } from '@/components/MediaGrid';
import { FeaturedSection } from '@/components/FeaturedSection';
import { Navigation } from '@/components/Navigation';
import { SampleData } from '@/components/SampleData';
import { Footer } from '@/components/Footer';

function App() {
  // State management
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchResults, setSearchResults] = useState<Media[]>([]);
  const [popularMovies, setPopularMovies] = useState<Media[]>([]);
  const [popularTvSeries, setPopularTvSeries] = useState<Media[]>([]);
  const [actionMovies, setActionMovies] = useState<Media[]>([]);
  const [horrorMovies, setHorrorMovies] = useState<Media[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedGenre, setSelectedGenre] = useState<string>('all');
  const [mediaTypeFilter, setMediaTypeFilter] = useState<'movie' | 'tv' | 'all'>('all');
  const [activeTab, setActiveTab] = useState<string>('home');
  const [showSampleData, setShowSampleData] = useState<boolean>(false);

  // Load initial data
  const loadInitialData = useCallback(async () => {
    try {
      // Load popular content and genres
      const [popularMoviesData, popularTvData, actionData, horrorData, genresData] = await Promise.all([
        trpc.getPopularMedia.query({ media_type: 'movie' }),
        trpc.getPopularMedia.query({ media_type: 'tv' }),
        trpc.getActionMovies.query({ page: 1 }),
        trpc.getHorrorMovies.query({ page: 1 }),
        trpc.getGenres.query()
      ]);

      setPopularMovies(popularMoviesData.results);
      setPopularTvSeries(popularTvData.results);
      setActionMovies(actionData.results);
      setHorrorMovies(horrorData.results);
      setGenres(genresData);
    } catch (error) {
      console.error('Failed to load initial data:', error);
    }
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  // Search functionality
  const handleSearch = useCallback(async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    try {
      const searchData: SearchQuery = {
        query: query.trim(),
        media_type: mediaTypeFilter,
        page: 1
      };
      
      const results = await trpc.searchMedia.query(searchData);
      setSearchResults(results.results);
    } catch (error) {
      console.error('Search failed:', error);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  }, [mediaTypeFilter]);

  // Debounced search
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (searchQuery) {
        handleSearch(searchQuery);
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [searchQuery, handleSearch]);

  // Genre filtering
  const handleGenreFilter = useCallback(async (genreId: string) => {
    if (genreId === 'all') {
      setSelectedGenre('all');
      return;
    }

    try {
      const genreData = await trpc.getMediaByGenre.query({
        genre_id: parseInt(genreId),
        media_type: mediaTypeFilter === 'all' ? 'movie' : mediaTypeFilter,
        page: 1
      });
      setSearchResults(genreData.results);
      setSelectedGenre(genreId);
      setSearchQuery(''); // Clear search when filtering by genre
    } catch (error) {
      console.error('Genre filtering failed:', error);
    }
  }, [mediaTypeFilter]);

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-gray-900/95 backdrop-blur-sm border-b border-gray-800">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold text-red-600">
              🎬 Cinemaxxx
            </h1>
            
            {/* Search Bar */}
            <div className="flex items-center space-x-4 flex-1 max-w-2xl mx-8">
              <div className="relative flex-1">
                <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search movies and TV series..."
                  value={searchQuery}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-gray-800 border-gray-700 text-white placeholder-gray-400 focus:border-red-500"
                />
              </div>
              
              <Select value={mediaTypeFilter} onValueChange={(value: 'movie' | 'tv' | 'all') => setMediaTypeFilter(value)}>
                <SelectTrigger className="w-32 bg-gray-800 border-gray-700 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-700">
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="movie">Movies</SelectItem>
                  <SelectItem value="tv">TV Shows</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Navigation activeTab={activeTab} onTabChange={setActiveTab} />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          {/* Home Tab */}
          <TabsContent value="home" className="space-y-8">
            {/* Search Results or Featured Content */}
            {searchQuery || selectedGenre !== 'all' ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold">
                    {searchQuery ? `Search Results for "${searchQuery}"` : 'Filtered Results'}
                  </h2>
                  {(searchQuery || selectedGenre !== 'all') && (
                    <Button 
                      variant="outline" 
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedGenre('all');
                        setSearchResults([]);
                      }}
                      className="border-gray-700 text-gray-300 hover:bg-gray-800"
                    >
                      Clear
                    </Button>
                  )}
                </div>
                
                <MediaGrid 
                  media={searchResults} 
                  isLoading={isSearching} 
                  emptyMessage={searchQuery ? "No results found" : "No content found for this genre"}
                />
              </div>
            ) : (
              <div className="space-y-8">
                {/* Featured Section */}
                <FeaturedSection />
                
                {/* Demo Notice */}
                <div className="bg-gradient-to-r from-red-900/20 to-blue-900/20 border border-red-800/30 rounded-lg p-6 mb-8">
                  <div className="flex items-center mb-3">
                    <div className="text-2xl mr-3">🚧</div>
                    <h3 className="text-lg font-semibold text-yellow-400">Demo Mode Active</h3>
                  </div>
                  <p className="text-gray-300 text-sm mb-2">
                    This is a frontend demo of the Cinemaxxx application. The backend handlers are currently stubs 
                    that return empty data arrays.
                  </p>
                  <p className="text-gray-400 text-xs">
                    In production, this would display real movie and TV series data from TMDB API integration.
                  </p>
                </div>

                {/* Popular Movies */}
                <section>
                  <h2 className="text-2xl font-bold mb-6 flex items-center">
                    <FilmIcon className="w-6 h-6 mr-2 text-red-500" />
                    Popular Movies
                  </h2>
                  <MediaGrid 
                    media={popularMovies.slice(0, 12)} 
                    emptyMessage="No popular movies available in demo mode" 
                  />
                </section>

                {/* Popular TV Series */}
                <section>
                  <h2 className="text-2xl font-bold mb-6 flex items-center">
                    <TvIcon className="w-6 h-6 mr-2 text-blue-500" />
                    Popular TV Series
                  </h2>
                  <MediaGrid 
                    media={popularTvSeries.slice(0, 12)} 
                    emptyMessage="No popular TV series available in demo mode" 
                  />
                </section>

                {/* Sample Data Section */}
                <SampleData showSample={showSampleData} onToggle={setShowSampleData} />
              </div>
            )}
          </TabsContent>

          {/* Movies Tab */}
          <TabsContent value="movies" className="space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Movies</h2>
              
              {/* Genre Filter */}
              <Select value={selectedGenre} onValueChange={handleGenreFilter}>
                <SelectTrigger className="w-48 bg-gray-800 border-gray-700 text-white">
                  <SelectValue placeholder="Filter by genre" />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-700">
                  <SelectItem value="all">All Genres</SelectItem>
                  {genres.map((genre: Genre) => (
                    <SelectItem key={genre.id} value={genre.id.toString()}>
                      {genre.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedGenre !== 'all' ? (
              <MediaGrid media={searchResults} />
            ) : (
              <div className="space-y-8">
                <section>
                  <h3 className="text-xl font-semibold mb-4">Popular Movies</h3>
                  <MediaGrid media={popularMovies} />
                </section>
                
                <section>
                  <h3 className="text-xl font-semibold mb-4">Action Movies</h3>
                  <MediaGrid media={actionMovies} />
                </section>
                
                <section>
                  <h3 className="text-xl font-semibold mb-4">Horror Movies</h3>
                  <MediaGrid media={horrorMovies} />
                </section>
              </div>
            )}
          </TabsContent>

          {/* TV Series Tab */}
          <TabsContent value="tv" className="space-y-8">
            <h2 className="text-2xl font-bold">TV Series</h2>
            <MediaGrid media={popularTvSeries} />
          </TabsContent>

          {/* Action Tab */}
          <TabsContent value="action" className="space-y-8">
            <h2 className="text-2xl font-bold">Action Movies</h2>
            <MediaGrid media={actionMovies} />
          </TabsContent>

          {/* Horror Tab */}
          <TabsContent value="horror" className="space-y-8">
            <h2 className="text-2xl font-bold">Horror Movies</h2>
            <MediaGrid media={horrorMovies} />
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}

export default App;