import { GithubIcon, HeartIcon, ExternalLinkIcon } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-gray-900 border-t border-gray-800 mt-16">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand Section */}
          <div className="space-y-3">
            <h3 className="text-xl font-bold text-red-600">🎬 Cinemaxxx</h3>
            <p className="text-gray-400 text-sm">
              Your ultimate destination for discovering movies and TV series. 
              Powered by The Movie Database (TMDB).
            </p>
            <div className="flex items-center text-sm text-gray-500">
              Made with <HeartIcon className="w-4 h-4 mx-1 text-red-500" /> for movie enthusiasts
            </div>
          </div>

          {/* Features */}
          <div className="space-y-3">
            <h4 className="font-semibold text-white">Features</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>• Search movies and TV series</li>
              <li>• Browse by genre</li>
              <li>• Popular and trending content</li>
              <li>• Action and Horror categories</li>
              <li>• Responsive design</li>
            </ul>
          </div>

          {/* Tech & Credits */}
          <div className="space-y-3">
            <h4 className="font-semibold text-white">Technology</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>• React + TypeScript</li>
              <li>• tRPC for API communication</li>
              <li>• Tailwind CSS + Radix UI</li>
              <li>• TMDB API integration</li>
            </ul>
            
            <div className="pt-4 border-t border-gray-800">
              <p className="text-xs text-gray-500">
                This product uses the TMDB API but is not endorsed or certified by TMDB.
              </p>
              <div className="flex items-center mt-2">
                <a 
                  href="https://www.themoviedb.org" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-blue-400 hover:text-blue-300 text-xs flex items-center"
                >
                  <ExternalLinkIcon className="w-3 h-3 mr-1" />
                  The Movie Database
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-800 mt-8 pt-6 flex flex-col sm:flex-row justify-between items-center">
          <p className="text-gray-500 text-sm">
            © 2024 Cinemaxxx. Demo application for educational purposes.
          </p>
          
          <div className="flex items-center space-x-4 mt-4 sm:mt-0">
            <div className="flex items-center text-xs text-gray-500">
              <span className="inline-block w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></span>
              Demo Mode Active
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}