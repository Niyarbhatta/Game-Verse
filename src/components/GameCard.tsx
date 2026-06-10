import React from 'react';
import { Star, Download, ShieldCheck } from 'lucide-react';

interface Game {
  id: string;
  title: string;
  genre: string;
  coverUrl: string;
  rating: number;
  downloadCount: number;
  developer: string;
  platforms: string[];
  category: string;
}

interface GameCardProps {
  game: Game;
  onViewDetails: (gameId: string) => void;
  onToggleFavorite?: (gameId: string) => void;
  isFavorite?: boolean;
}

export const GameCard: React.FC<GameCardProps> = ({
  game,
  onViewDetails,
  onToggleFavorite,
  isFavorite
}) => {
  return (
    <div 
      className="group bg-zinc-900/80 backdrop-blur-md rounded-xl border border-zinc-800 hover:border-cyan-500/50 hover:shadow-cyan-500/5 shadow-lg overflow-hidden transition-all duration-300 transform hover:-translate-y-1 flex flex-col h-full"
      id={`game-card-${game.id}`}
    >
      {/* Cover Image Container */}
      <div className="relative aspect-video w-full overflow-hidden bg-zinc-950">
        <img 
          src={game.coverUrl} 
          alt={game.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          onError={(e) => {
            (e.target as any).src = 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=600';
          }}
        />
        {/* Top Indicators */}
        <div className="absolute top-2 left-2 flex gap-1.5 flex-wrap">
          <span className="px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase bg-zinc-950/90 text-cyan-400 border border-cyan-500/20 rounded">
            {game.category}
          </span>
          {game.rating >= 4.7 && (
            <span className="px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase bg-amber-500 text-zinc-950 rounded flex items-center gap-0.5">
              <Star className="w-2.5 h-2.5 fill-current" /> PLATINUM
            </span>
          )}
        </div>

        {/* Favorite Icon */}
        {onToggleFavorite && (
          <button 
            onClick={(e) => { e.stopPropagation(); onToggleFavorite(game.id); }}
            className={`absolute top-2 right-2 p-1.5 rounded-lg backdrop-blur-md transition-all ${
              isFavorite 
                ? 'bg-indigo-600 text-white border border-indigo-500' 
                : 'bg-zinc-950/60 text-zinc-400 hover:text-white hover:bg-zinc-950'
            }`}
          >
            <Star className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
          </button>
        )}
      </div>

      {/* Card Details */}
      <div className="p-4 flex flex-col flex-grow justify-between">
        <div>
          <div className="flex items-center gap-1.5 text-[11px] text-zinc-400 font-semibold mb-1">
            <span className="text-indigo-400">{game.developer}</span>
            <span>•</span>
            <span>{game.genre}</span>
          </div>

          <h3 className="font-bold text-zinc-100 group-hover:text-cyan-400 transition-colors line-clamp-1 text-base">
            {game.title}
          </h3>
        </div>

        <div className="mt-4 pt-3 border-t border-zinc-800/60 flex items-center justify-between">
          <div className="flex gap-3">
            <div className="flex items-center gap-1 text-zinc-300">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span className="text-xs font-bold">{game.rating}</span>
            </div>
            <div className="flex items-center gap-1 text-zinc-400">
              <Download className="w-3.5 h-3.5" />
              <span className="text-xs">{(game.downloadCount || 0).toLocaleString()}</span>
            </div>
          </div>
          
          <button 
            onClick={() => onViewDetails(game.id)}
            className="px-3 py-1.5 text-xs font-bold rounded-lg bg-zinc-800 text-zinc-200 group-hover:bg-cyan-500 group-hover:text-zinc-950 transition-all cursor-pointer shadow-md inline-flex items-center gap-1"
          >
            Details
          </button>
        </div>
      </div>
    </div>
  );
};
