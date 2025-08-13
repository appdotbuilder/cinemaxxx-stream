import { FilmIcon, TvIcon } from 'lucide-react';

interface MediaPlaceholderProps {
  type?: 'movie' | 'tv';
  className?: string;
}

export function MediaPlaceholder({ type = 'movie', className = '' }: MediaPlaceholderProps) {
  return (
    <div className={`bg-gray-800 border border-gray-700 rounded-lg flex items-center justify-center aspect-[2/3] ${className}`}>
      <div className="text-center text-gray-500">
        {type === 'movie' ? (
          <FilmIcon className="w-12 h-12 mx-auto mb-2" />
        ) : (
          <TvIcon className="w-12 h-12 mx-auto mb-2" />
        )}
        <p className="text-sm">No Image</p>
      </div>
    </div>
  );
}