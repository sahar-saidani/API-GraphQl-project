import { Globe, MessageSquare, Tag, User } from 'lucide-react';
import type { RecipeItem } from '../lib/recipe-types';

interface RecetteCardProps {
  recette: RecipeItem;
  onClick: () => void;
}

export function RecetteCard({ recette, onClick }: RecetteCardProps) {
  return (
    <div
      onClick={onClick}
      className="bg-white rounded-2xl border border-gray-200 hover:border-orange-300 hover:shadow-xl transition-all cursor-pointer overflow-hidden group"
    >
      <div className="h-44 bg-gradient-to-br from-orange-500 via-amber-500 to-yellow-400 relative overflow-hidden">
        {recette.image ? (
          <img
            src={recette.image}
            alt={recette.name}
            className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-transparent" />

        <div className="absolute top-4 right-4">
          {recette.category && (
            <span className="px-3 py-1 bg-white/90 backdrop-blur-sm text-orange-900 text-xs font-semibold rounded-full shadow-sm">
              {recette.category}
            </span>
          )}
        </div>

        <div className="absolute bottom-4 left-4 right-4">
          <p className="text-white/80 text-xs uppercase tracking-[0.2em] mb-2">Recette reliee</p>
          <h3 className="text-xl font-bold text-white line-clamp-2">{recette.name}</h3>
        </div>
      </div>

      <div className="p-5">
        <div className="flex flex-wrap gap-2">
          {recette.ingredients.slice(0, 3).map((ingredient) => (
            <span
              key={`${recette.id}-${ingredient.name}`}
              className="px-2.5 py-1 bg-orange-50 text-orange-700 text-xs font-medium rounded-full"
            >
              {ingredient.name}
            </span>
          ))}
        </div>

        <div className="mt-4 flex items-center gap-3 text-xs text-gray-500">
          <div className="flex items-center gap-1.5">
            <Tag className="w-3.5 h-3.5" />
            <span>{recette.ingredients.length} ingredients</span>
          </div>
          <div className="flex items-center gap-1.5">
            <MessageSquare className="w-3.5 h-3.5" />
            <span>{recette.commentsCount}</span>
          </div>
          {recette.area && (
            <div className="flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5" />
              <span>{recette.area}</span>
            </div>
          )}
        </div>

        <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            {recette.author?.avatar ? (
              <img
                src={recette.author.avatar}
                alt={recette.author.fullName || recette.author.username || 'Auteur'}
                className="w-9 h-9 rounded-full object-cover border border-gray-200"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-orange-100 text-orange-700 flex items-center justify-center">
                <User className="w-4 h-4" />
              </div>
            )}
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">
                {recette.author?.fullName || recette.author?.username || 'Auteur non renseigne'}
              </p>
              <p className="text-xs text-gray-500 truncate">
                {recette.author?.companyName || 'Communaute recette'}
              </p>
            </div>
          </div>

          <div className="text-right">
            <p className="text-xs text-gray-500">Recette</p>
            <p className="text-sm font-semibold text-gray-900">#{recette.id}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
