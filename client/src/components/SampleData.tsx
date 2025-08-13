import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PlayIcon, StarIcon, CalendarIcon, FilmIcon, TvIcon } from 'lucide-react';
import type { Media } from '../../../server/src/schema';

// Sample data to demonstrate the UI - this simulates what would come from TMDB API
const sampleMovies: Media[] = [
  {
    id: 1,
    tmdb_id: 550,
    title: "Fight Club",
    overview: "A ticking-time-bomb insomniac and a slippery soap salesman channel primal male aggression into a shocking new form of therapy.",
    poster_path: "/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg",
    backdrop_path: "/52AfXWuXCHn3UjD17rBruA9f5qb.jpg",
    popularity: 61.416,
    vote_average: 8.433,
    vote_count: 26280,
    adult: false,
    original_language: "en",
    genre_ids: [18],
    created_at: new Date(),
    updated_at: new Date(),
    original_title: "Fight Club",
    release_date: "1999-10-15",
    runtime: 139,
    budget: 63000000,
    revenue: 100853753,
    media_type: 'movie' as const
  },
  {
    id: 2,
    tmdb_id: 238,
    title: "The Godfather",
    overview: "Spanning the years 1945 to 1955, a chronicle of the fictional Italian-American Corleone crime family.",
    poster_path: "/3bhkrj58Vtu7enYsRolD1fZdja1.jpg",
    backdrop_path: "/tmU7GeKVybMWFButWEGl2M4GeiP.jpg",
    popularity: 149.593,
    vote_average: 8.7,
    vote_count: 19474,
    adult: false,
    original_language: "en",
    genre_ids: [18, 80],
    created_at: new Date(),
    updated_at: new Date(),
    original_title: "The Godfather",
    release_date: "1972-03-14",
    runtime: 175,
    budget: 6000000,
    revenue: 245066411,
    media_type: 'movie' as const
  },
  {
    id: 3,
    tmdb_id: 1399,
    title: "Game of Thrones",
    overview: "Seven noble families fight for control of the mythical land of Westeros. Friction between the houses leads to full-scale war.",
    poster_path: "/1XS1oqL89opfnbLl8WnZY1O1uJx.jpg",
    backdrop_path: "/2OMB0ynKlyIenMJWI2Dy9IWT4c.jpg",
    popularity: 369.594,
    vote_average: 8.3,
    vote_count: 11504,
    adult: false,
    original_language: "en",
    genre_ids: [18, 10765, 10759],
    created_at: new Date(),
    updated_at: new Date(),
    original_name: "Game of Thrones",
    first_air_date: "2011-04-17",
    last_air_date: "2019-05-19",
    number_of_episodes: 73,
    number_of_seasons: 8,
    status: "Ended",
    media_type: 'tv' as const
  },
  {
    id: 4,
    tmdb_id: 603,
    title: "The Matrix",
    overview: "Set in the 22nd century, The Matrix tells the story of a computer hacker who joins a group of underground insurgents fighting the vast and powerful computers who now rule the earth.",
    poster_path: "/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg",
    backdrop_path: "/fNG7i7RqMErkcqhohV2a6cV1Ehy.jpg",
    popularity: 118.331,
    vote_average: 8.2,
    vote_count: 24821,
    adult: false,
    original_language: "en",
    genre_ids: [28, 878],
    created_at: new Date(),
    updated_at: new Date(),
    original_title: "The Matrix",
    release_date: "1999-03-30",
    runtime: 136,
    budget: 63000000,
    revenue: 463517383,
    media_type: 'movie' as const
  },
  {
    id: 5,
    tmdb_id: 155,
    title: "The Dark Knight",
    overview: "Batman raises the stakes in his war on crime. With the help of Lt. Jim Gordon and District Attorney Harvey Dent, Batman sets out to dismantle the remaining criminal organizations that plague the streets.",
    poster_path: "/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
    backdrop_path: "/dqK9Hag1054tghRQSqLSfrkvQnA.jpg",
    popularity: 132.49,
    vote_average: 8.5,
    vote_count: 32107,
    adult: false,
    original_language: "en",
    genre_ids: [28, 80, 18],
    created_at: new Date(),
    updated_at: new Date(),
    original_title: "The Dark Knight",
    release_date: "2008-07-16",
    runtime: 152,
    budget: 185000000,
    revenue: 1004558444,
    media_type: 'movie' as const
  },
  {
    id: 6,
    tmdb_id: 60735,
    title: "The Flash",
    overview: "After being struck by lightning, CSI investigator Barry Allen awakens from a nine-month coma to discover he has been granted the gift of super speed.",
    poster_path: "/lJA2RCMfsWoskqlQhXPSLFQGXEJ.jpg",
    backdrop_path: "/9yxep7oJdkj3Pla9TD9gKflRApY.jpg",
    popularity: 2218.44,
    vote_average: 7.7,
    vote_count: 10430,
    adult: false,
    original_language: "en",
    genre_ids: [18, 10765],
    created_at: new Date(),
    updated_at: new Date(),
    original_name: "The Flash",
    first_air_date: "2014-10-07",
    last_air_date: "2023-05-24",
    number_of_episodes: 184,
    number_of_seasons: 9,
    status: "Ended",
    media_type: 'tv' as const
  }
];

interface SampleDataProps {
  showSample: boolean;
  onToggle: (show: boolean) => void;
}

export function SampleData({ showSample, onToggle }: SampleDataProps) {
  const [displayedData, setDisplayedData] = useState<Media[]>([]);

  useEffect(() => {
    if (showSample) {
      setDisplayedData(sampleMovies);
    } else {
      setDisplayedData([]);
    }
  }, [showSample]);

  return (
    <div className="space-y-6">
      {/* Sample Data Toggle */}
      <div className="bg-gradient-to-r from-blue-900/20 to-purple-900/20 border border-blue-800/30 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-blue-400">Preview Sample Data</h3>
            <p className="text-gray-400 text-sm">See how the interface would look with real TMDB data</p>
          </div>
          <Button
            onClick={() => onToggle(!showSample)}
            className={showSample ? 'bg-blue-600 hover:bg-blue-700' : 'bg-gray-600 hover:bg-gray-700'}
          >
            {showSample ? 'Hide Sample' : 'Show Sample'}
          </Button>
        </div>
      </div>

      {/* Sample Media Grid */}
      {showSample && displayedData.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-xl font-semibold text-white">Sample Content (Demo)</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {displayedData.map((item: Media) => (
              <Card key={`sample-${item.id}`} className="group bg-gray-800 border-gray-700 hover:border-blue-500 transition-all duration-300 hover:scale-105">
                <CardContent className="p-0">
                  <div className="relative">
                    <img
                      src={`https://image.tmdb.org/t/p/w500${item.poster_path}`}
                      alt={item.title}
                      className="w-full aspect-[2/3] object-cover rounded-t-lg"
                    />
                    
                    {/* Overlay with play button */}
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-60 transition-all duration-300 flex items-center justify-center rounded-t-lg">
                      <Button
                        size="icon"
                        className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-blue-600 hover:bg-blue-700"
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
                        <span className="text-yellow-400">
                          {item.vote_average.toFixed(1)}
                        </span>
                      </Badge>
                    </div>
                  </div>

                  <div className="p-3 space-y-2">
                    <h3 className="font-semibold text-sm line-clamp-2 text-white group-hover:text-blue-400 transition-colors">
                      {item.title}
                    </h3>
                    
                    <div className="flex items-center justify-between text-xs text-gray-400">
                      <div className="flex items-center">
                        <CalendarIcon className="w-3 h-3 mr-1" />
                        {item.media_type === 'movie' 
                          ? new Date('release_date' in item ? item.release_date || '' : '').getFullYear()
                          : new Date('first_air_date' in item ? item.first_air_date || '' : '').getFullYear()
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
        </div>
      )}
    </div>
  );
}