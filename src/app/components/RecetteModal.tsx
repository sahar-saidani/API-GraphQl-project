import { ExternalLink, Globe, Mail, MessageSquare, PlayCircle, User, X } from 'lucide-react';
import { useQuery } from '@apollo/client/react';
import { GET_RECETTE } from '../lib/graphql-queries';
import type { RecipeItem } from '../lib/recipe-types';

interface RecetteModalProps {
  recette: RecipeItem;
  onClose: () => void;
}

export function RecetteModal({ recette, onClose }: RecetteModalProps) {
  const { data, loading, error } = useQuery(GET_RECETTE, {
    variables: { id: recette.id },
  });

  const selectedRecette = data?.recette || recette;
  const author = selectedRecette.author;
  const comments = selectedRecette.comments || [];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity" onClick={onClose} />

      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-3xl shadow-2xl max-w-5xl w-full max-h-[92vh] overflow-hidden">
          <div className="sticky top-0 bg-gradient-to-r from-orange-700 via-amber-600 to-yellow-500 px-6 py-8 relative">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 bg-white/15 hover:bg-white/25 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-white" />
            </button>

            <div className="flex items-start gap-4">
              {selectedRecette.image ? (
                <img
                  src={selectedRecette.image}
                  alt={selectedRecette.name}
                  className="w-20 h-20 rounded-2xl object-cover border border-white/20"
                />
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-white/15 flex items-center justify-center">
                  <User className="w-8 h-8 text-white" />
                </div>
              )}

              <div className="flex-1 min-w-0">
                <p className="text-white/70 text-xs uppercase tracking-[0.25em] mb-2">Recipe / Ingredient / Category / Author</p>
                <h2 className="text-3xl font-bold text-white mb-3">{selectedRecette.name}</h2>
                <div className="flex flex-wrap gap-2">
                  {selectedRecette.category && (
                    <span className="px-3 py-1 bg-white/15 text-white text-sm rounded-full">
                      {selectedRecette.category}
                    </span>
                  )}
                  {selectedRecette.area && (
                    <span className="px-3 py-1 bg-white/15 text-white text-sm rounded-full">
                      {selectedRecette.area}
                    </span>
                  )}
                  {selectedRecette.tags?.map((tag: string) => (
                    <span key={tag} className="px-3 py-1 bg-white/15 text-white text-sm rounded-full">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="overflow-y-auto max-h-[calc(92vh-170px)]">
            <div className="p-6 space-y-6">
              {error && (
                <div className="p-4 rounded-xl border border-red-200 bg-red-50 text-red-800">
                  Erreur GraphQL: {error.message}
                </div>
              )}

              <section className="grid gap-4 md:grid-cols-3">
                <div className="rounded-2xl border border-gray-200 bg-amber-50 p-4">
                  <p className="text-xs uppercase tracking-wide text-gray-500 mb-2">Ingredients</p>
                  <div className="text-2xl font-bold text-gray-900">{selectedRecette.ingredients.length}</div>
                </div>
                <div className="rounded-2xl border border-gray-200 bg-amber-50 p-4">
                  <p className="text-xs uppercase tracking-wide text-gray-500 mb-2">Commentaires</p>
                  <div className="flex items-center gap-2 text-2xl font-bold text-gray-900">
                    <MessageSquare className="w-5 h-5 text-orange-600" />
                    {selectedRecette.commentsCount ?? comments.length}
                  </div>
                </div>
                <div className="rounded-2xl border border-gray-200 bg-amber-50 p-4">
                  <p className="text-xs uppercase tracking-wide text-gray-500 mb-2">Origine</p>
                  <div className="flex items-center gap-2 text-2xl font-bold text-gray-900">
                    <Globe className="w-5 h-5 text-orange-600" />
                    {selectedRecette.area || 'N/A'}
                  </div>
                </div>
              </section>

              <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
                <div className="rounded-2xl border border-gray-200 p-5">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Ingredients</h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {selectedRecette.ingredients.map((ingredient) => (
                      <div key={`${selectedRecette.id}-${ingredient.name}`} className="rounded-xl border border-gray-200 bg-gray-50 p-3">
                        <p className="font-semibold text-gray-900">{ingredient.name}</p>
                        {ingredient.measure && <p className="text-sm text-gray-600 mt-1">{ingredient.measure}</p>}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-gray-200 p-5">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Auteur et sources</h3>
                  <div className="space-y-4">
                    {author ? (
                      <div className="rounded-xl bg-gray-50 p-4">
                        <div className="flex items-center gap-3">
                          {author.avatar ? (
                            <img src={author.avatar} alt={author.fullName || author.username || 'Auteur'} className="w-12 h-12 rounded-full object-cover" />
                          ) : (
                            <div className="w-12 h-12 rounded-full bg-orange-100 text-orange-700 flex items-center justify-center">
                              <User className="w-5 h-5" />
                            </div>
                          )}
                          <div>
                            <p className="font-semibold text-gray-900">{author.fullName || author.username}</p>
                            {author.companyName && <p className="text-sm text-gray-600">{author.companyName}</p>}
                          </div>
                        </div>
                        {author.email && (
                          <div className="mt-3 flex items-center gap-2 text-sm text-gray-700">
                            <Mail className="w-4 h-4 text-orange-700" />
                            <span>{author.email}</span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="text-gray-600">Auteur non resolu.</p>
                    )}

                    {selectedRecette.source && (
                      <a
                        href={selectedRecette.source}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-2 text-orange-700 hover:text-orange-800 font-medium"
                      >
                        <ExternalLink className="w-4 h-4" />
                        Voir la source
                      </a>
                    )}
                    {selectedRecette.youtube && (
                      <a
                        href={selectedRecette.youtube}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-2 text-orange-700 hover:text-orange-800 font-medium"
                      >
                        <PlayCircle className="w-4 h-4" />
                        Voir la video
                      </a>
                    )}
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-gray-200 p-5">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Instructions {loading ? '(chargement...)' : `(${selectedRecette.instructions?.length || 0} etapes)`}
                </h3>
                <div className="space-y-3">
                  {(selectedRecette.instructions || []).map((instruction: string, index: number) => (
                    <div key={`${selectedRecette.id}-step-${index}`} className="flex gap-4">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-orange-500 to-amber-600 text-white flex items-center justify-center font-bold text-sm shadow-sm">
                        {index + 1}
                      </div>
                      <p className="flex-1 text-gray-700 leading-relaxed pt-1">{instruction}</p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-2xl border border-gray-200 p-5">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Commentaires relies ({comments.length})</h3>
                <div className="space-y-3">
                  {comments.length === 0 && <p className="text-gray-600">Aucun commentaire disponible.</p>}

                  {comments.map((comment: any) => (
                    <div key={comment.id} className="rounded-2xl border border-gray-200 bg-slate-50 p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="font-semibold text-gray-900">
                            {comment.author?.fullName || comment.author?.username || 'Auteur anonyme'}
                          </p>
                          {comment.email && <p className="text-sm text-gray-500">{comment.email}</p>}
                        </div>
                        <div className="text-sm text-gray-500">Likes: {comment.likes}</div>
                      </div>
                      <p className="mt-3 text-gray-700 leading-6">{comment.body}</p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
