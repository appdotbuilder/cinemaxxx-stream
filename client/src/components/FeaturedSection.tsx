import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PlayIcon, InfoIcon, StarIcon, CalendarIcon } from 'lucide-react';
import { trpc } from '@/utils/trpc';
import type { Media } from '../../../server/src/schema';

export function FeaturedSection() {
  const [featuredContent, setFeaturedContent] = useState<Media[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  const loadFeaturedContent = useCallback(async () => {
    try {
      // Get popular movies for featured content
      const popularMovies = await trpc.getPopularMedia.query({ media_type: 'movie', page: 1 });
      setFeaturedContent(popularMovies.results.slice(0, 5));
    } catch (error) {
      console.error('Failed to load featured content:', error);
    }
  }, []);

  useEffect(() => {
    loadFeaturedContent();
  }, [loadFeaturedContent]);

  // Auto-rotate featured content
  useEffect(() => {
    if (featuredContent.length > 0) {
      const interval = setInterval(() => {
        setCurrentIndex((prevIndex) => (prevIndex + 1) % featuredContent.length);
      }, 5000);
      
      return () => clearInterval(interval);
    }
  }, [featuredContent.length]);

  if (featuredContent.length === 0) {
    return (
      <div className="relative h-96 bg-gradient-to-r from-gray-800 to-gray-700 rounded-lg flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="text-6xl mb-4">🎭</div>
          <h2 className="text-2xl font-bold text-white mb-3">Featured Content</h2>
          <p className="text-gray-400 mb-2">Demo mode: Featured content would appear here</p>
          <p className="text-gray-500 text-sm">
            With TMDB integration, this section would showcase trending movies and series
          </p>
        </div>
      </div>
    );
  }

  const currentItem = featuredContent[currentIndex];
  const getImageUrl = (path: string | null) => {
    if (!path) return '/placeholder-backdrop.jpg';
    return `https://image.tmdb.org/t/p/original${path}`;
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'TBA';
    try {
      return new Date(dateString).getFullYear().toString();
    } catch {
      return 'TBA';
    }
  };

  return (
    <div className="relative h-96 md:h-[500px] rounded-lg overflow-hidden group">
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center transition-all duration-1000"
        style={{ 
          backgroundImage: `url(${getImageUrl(currentItem.backdrop_path)})` 
        }}
      />
      
      {/* Overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent" />
      
      {/* Content */}
      <div className="relative h-full flex items-center">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl space-y-4">
            {/* Title */}
            <h1 className="text-3xl md:text-5xl font-bold text-white leading-tight">
              {currentItem.title}
            </h1>
            
            {/* Metadata */}
            <div className="flex items-center space-x-4 text-sm">
              <Badge variant="secondary" className="bg-red-600 text-white">
                Featured
              </Badge>
              
              <div className="flex items-center text-yellow-400">
                <StarIcon className="w-4 h-4 mr-1 fill-current" />
                <span>{currentItem.vote_average.toFixed(1)}</span>
              </div>
              
              <div className="flex items-center text-gray-300">
                <CalendarIcon className="w-4 h-4 mr-1" />
                <span>
                  {currentItem.media_type === 'movie' 
                    ? formatDate('release_date' in currentItem ? currentItem.release_date : null)
                    : formatDate('first_air_date' in currentItem ? currentItem.first_air_date : null)
                  }
                </span>
              </div>
            </div>
            
            {/* Overview */}
            {currentItem.overview && (
              <p className="text-gray-200 text-sm md:text-base leading-relaxed line-clamp-3">
                {currentItem.overview}
              </p>
            )}
            
            {/* Action Buttons */}
            <div className="flex items-center space-x-4 pt-4">
              <Button className="bg-red-600 hover:bg-red-700 text-white">
                <PlayIcon className="w-4 h-4 mr-2" />
                Watch Now
              </Button>
              
              <Button variant="outline" className="border-gray-500 text-white hover:bg-gray-800">
                <InfoIcon className="w-4 h-4 mr-2" />
                More Info
              </Button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Navigation Dots */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
        {featuredContent.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            className={`w-2 h-2 rounded-full transition-all duration-300 ${
              index === currentIndex 
                ? 'bg-red-600 w-8' 
                : 'bg-gray-400 hover:bg-gray-300'
            }`}
          />
        ))}
      </div>
      
      {/* Thumbnail Preview */}
      <div className="absolute bottom-4 right-4 hidden lg:flex space-x-2">
        {featuredContent.map((item: Media, index: number) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            className={`w-16 h-24 rounded overflow-hidden transition-all duration-300 ${
              index === currentIndex 
                ? 'ring-2 ring-red-600 scale-110' 
                : 'opacity-70 hover:opacity-100'
            }`}
          >
            <img
              src={`https://image.tmdb.org/t/p/w200${item.poster_path}`}
              alt={item.title}
              className="w-full h-full object-cover"
              onError={(e: React.SyntheticEvent<HTMLImageElement>) => {
                const target = e.target as HTMLImageElement;
                target.src = '/placeholder-movie.jpg';
              }}
            />
          </button>
        ))}
      </div>
    </div>
  );
}