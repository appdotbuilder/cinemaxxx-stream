import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { StarIcon, PlayIcon, CalendarIcon, TvIcon, FilmIcon, InfoIcon } from 'lucide-react';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { MediaPlaceholder } from '@/components/MediaPlaceholder';
import type { Media } from '../../../server/src/schema';

interface MediaGridProps {
  media: Media[];
  isLoading?: boolean;
  emptyMessage?: string;
}

export function MediaGrid({ media, isLoading = false, emptyMessage = "No content available" }: MediaGridProps) {
  const getImageUrl = (path: string | null) => {
    if (!path) return '/placeholder-movie.jpg';
    return `https://image.tmdb.org/t/p/w500${path}`;
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'TBA';
    try {
      return new Date(dateString).getFullYear().toString();
    } catch {
      return 'TBA';
    }
  };

  const getRatingColor = (rating: number) => {
    if (rating >= 8) return 'text-green-400';
    if (rating >= 6) return 'text-yellow-400';
    return 'text-red-400';
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {Array.from({ length: 12 }).map((_, index) => (
          <div key={index} className="space-y-3">
            <Skeleton className="aspect-[2/3] rounded-lg bg-gray-800" />
            <Skeleton className="h-4 bg-gray-800" />
            <Skeleton className="h-3 w-3/4 bg-gray-800" />
          </div>
        ))}
      </div>
    );
  }

  if (media.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-400 text-6xl mb-4">🎭</div>
        <p className="text-gray-400 text-lg mb-2">{emptyMessage}</p>
        <p className="text-gray-500 text-sm">
          {/* STUB NOTICE: The backend handlers are currently returning empty arrays */}
          This is demo data. Real TMDB integration will populate this section.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
      {media.map((item: Media) => (
        <Card key={`${item.media_type}-${item.id}`} className="group bg-gray-800 border-gray-700 hover:border-red-500 transition-all duration-300 hover:scale-105">
          <CardContent className="p-0">
            <div className="relative">
              <img
                src={getImageUrl(item.poster_path)}
                alt={item.title}
                className="w-full aspect-[2/3] object-cover rounded-t-lg"
                onError={(e: React.SyntheticEvent<HTMLImageElement>) => {
                  const target = e.target as HTMLImageElement;
                  target.src = '/placeholder-movie.jpg';
                }}
              />
              
              {/* Overlay with play button */}
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-60 transition-all duration-300 flex items-center justify-center rounded-t-lg">
                <Button
                  size="icon"
                  className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-red-600 hover:bg-red-700"
                >
                  <PlayIcon className="w-6 h-6" />
                </Button>
              </div>

              {/* Media type indicator */}
              <div className="absolute top-2 right-2">
                <Badge variant="secondary" className="bg-gray-900/80 text-white text-xs">
                  {item.media_type === 'movie' ? (
                    <FilmIcon className="w-3 h-3 mr-1" />
                  ) : (
                    <TvIcon className="w-3 h-3 mr-1" />
                  )}
                  {item.media_type === 'movie' ? 'Movie' : 'TV'}
                </Badge>
              </div>

              {/* Rating */}
              <div className="absolute bottom-2 left-2">
                <Badge variant="secondary" className="bg-gray-900/80 text-white text-xs">
                  <StarIcon className="w-3 h-3 mr-1 fill-current" />
                  <span className={getRatingColor(item.vote_average)}>
                    {item.vote_average.toFixed(1)}
                  </span>
                </Badge>
              </div>
            </div>

            <div className="p-3 space-y-2">
              <h3 className="font-semibold text-sm line-clamp-2 text-white group-hover:text-red-400 transition-colors">
                {item.title}
              </h3>
              
              <div className="flex items-center justify-between text-xs text-gray-400">
                <div className="flex items-center">
                  <CalendarIcon className="w-3 h-3 mr-1" />
                  {item.media_type === 'movie' 
                    ? formatDate('release_date' in item ? item.release_date : null)
                    : formatDate('first_air_date' in item ? item.first_air_date : null)
                  }
                </div>
                
                <div className="flex items-center">
                  <span className="text-gray-500">
                    {item.vote_count} votes
                  </span>
                </div>
              </div>

              {item.overview && (
                <p className="text-xs text-gray-400 line-clamp-2">
                  {item.overview}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}