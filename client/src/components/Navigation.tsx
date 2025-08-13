import { Button } from '@/components/ui/button';
import { HomeIcon, FilmIcon, TvIcon, ZapIcon, SkullIcon } from 'lucide-react';

interface NavigationProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export function Navigation({ activeTab, onTabChange }: NavigationProps) {
  const navItems = [
    { id: 'home', label: 'Home', icon: HomeIcon },
    { id: 'movies', label: 'Movies', icon: FilmIcon },
    { id: 'tv', label: 'TV Series', icon: TvIcon },
    { id: 'action', label: 'Action', icon: ZapIcon },
    { id: 'horror', label: 'Horror', icon: SkullIcon },
  ];

  return (
    <nav className="flex items-center space-x-2">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <Button
            key={item.id}
            variant={activeTab === item.id ? 'default' : 'ghost'}
            size="sm"
            onClick={() => onTabChange(item.id)}
            className={`flex items-center space-x-2 ${
              activeTab === item.id
                ? 'bg-red-600 text-white hover:bg-red-700'
                : 'text-gray-300 hover:text-white hover:bg-gray-800'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span className="hidden sm:inline">{item.label}</span>
          </Button>
        );
      })}
    </nav>
  );
}