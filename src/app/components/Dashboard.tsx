import { useEffect, useState } from 'react';
import { useQuery, useSubscription } from '@apollo/client/react';
import {
  GET_RECETTES_PAGE,
  GET_CATEGORIES,
  GET_AREAS,
  NOUVELLE_RECETTE_SUBSCRIPTION,
} from '../lib/graphql-queries';
import { KeycloakHeader } from './KeycloakHeader';
import { RecetteCard } from './RecetteCard';
import { RecetteModal } from './RecetteModal';
import { AjouterRecetteModal } from './AjouterRecetteModal';
import type { RecipeItem } from '../lib/recipe-types';
import { ArrowUpDown, Bell, ChevronLeft, ChevronRight, Filter, MapPin, Plus, Search } from 'lucide-react';
import { toast } from 'sonner';

interface DashboardProps {
  hideHeader?: boolean;
}

export function Dashboard({ hideHeader = false }: DashboardProps) {
  const [selectedRecette, setSelectedRecette] = useState<RecipeItem | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [ingredientTerm, setIngredientTerm] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [appliedIngredient, setAppliedIngredient] = useState('');
  const [selectedCategorie, setSelectedCategorie] = useState('');
  const [selectedArea, setSelectedArea] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState(1);
  const [page, setPage] = useState(0);
  const limit = 9;

  const { data, loading, error, refetch } = useQuery(GET_RECETTES_PAGE, {
    variables: {
      search: appliedSearch || undefined,
      categorie: selectedCategorie || undefined,
      ingredient: appliedIngredient || undefined,
      area: selectedArea || undefined,
      limit,
      skip: page * limit,
      sortBy,
      sortOrder,
    },
  });

  const { data: categoriesData } = useQuery(GET_CATEGORIES);
  const { data: areasData } = useQuery(GET_AREAS);

  useSubscription(NOUVELLE_RECETTE_SUBSCRIPTION, {
    onData: ({ data: subscriptionData }) => {
      if (subscriptionData?.data?.nouvelleRecette) {
        toast.success(`Nouvelle recette ajoutee: ${subscriptionData.data.nouvelleRecette.name}`, {
          icon: <Bell className="w-4 h-4" />,
        });
        refetch();
      }
    },
  });

  useEffect(() => {
    setPage(0);
  }, [appliedSearch, appliedIngredient, selectedCategorie, selectedArea, sortBy, sortOrder]);

  const recettes = data?.recettesPage?.items || [];
  const totalCount = data?.recettesPage?.totalCount || 0;
  const hasMore = data?.recettesPage?.hasMore || false;
  const totalPages = Math.ceil(totalCount / limit);
  const paginationWindow = 5;
  const startPage = Math.max(0, page - Math.floor(paginationWindow / 2));
  const endPage = Math.min(totalPages, startPage + paginationWindow);
  const visiblePages = Array.from(
    { length: Math.max(0, endPage - startPage) },
    (_, index) => startPage + index,
  );

  const handleSearch = () => {
    setAppliedSearch(searchTerm.trim());
    setAppliedIngredient(ingredientTerm.trim());
    setPage(0);
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setIngredientTerm('');
    setAppliedSearch('');
    setAppliedIngredient('');
    setSelectedCategorie('');
    setSelectedArea('');
    setPage(0);
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(249,115,22,0.18),transparent_32%),linear-gradient(135deg,#fff7ed,#fffbeb_42%,#fefce8)]">
      {!hideHeader && <KeycloakHeader />}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 mb-6">
            <div>
              <p className="text-orange-700 text-xs font-semibold uppercase tracking-[0.3em] mb-3">Recipe Graph</p>
              <h2 className="text-4xl font-black text-slate-950">Recettes, ingredients, categories</h2>
              <p className="text-slate-600 mt-2 max-w-3xl">
                Le schema expose maintenant des recettes reliees a leurs ingredients, categorie,
                auteur et commentaires.
              </p>
            </div>

            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-orange-500 to-amber-600 text-white rounded-2xl hover:from-orange-600 hover:to-amber-700 font-medium transition-all shadow-lg hover:shadow-xl"
            >
              <Plus className="w-5 h-5" />
              Ajouter une recette
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-3 mb-6">
            <div className="rounded-2xl border border-orange-100 bg-white/90 backdrop-blur p-5">
              <p className="text-sm text-slate-500">Recettes visibles</p>
              <p className="text-3xl font-black text-slate-950 mt-2">{totalCount}</p>
            </div>
            <div className="rounded-2xl border border-orange-100 bg-white/90 backdrop-blur p-5">
              <p className="text-sm text-slate-500">Categories</p>
              <p className="text-3xl font-black text-slate-950 mt-2">{categoriesData?.categories?.length || 0}</p>
            </div>
            <div className="rounded-2xl border border-orange-100 bg-white/90 backdrop-blur p-5">
              <p className="text-sm text-slate-500">Zones culinaires</p>
              <p className="text-3xl font-black text-slate-950 mt-2">{areasData?.areas?.length || 0}</p>
            </div>
          </div>

          <div className="bg-white/90 backdrop-blur rounded-2xl border border-orange-100 p-4 shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-gray-700 mb-1.5">Recherche recette</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    placeholder="Ex: chicken, soup, curry"
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">Ingredient</label>
                <div className="relative">
                  <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={ingredientTerm}
                    onChange={(e) => setIngredientTerm(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    placeholder="Ex: garlic"
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">Categorie</label>
                <select
                  value={selectedCategorie}
                  onChange={(e) => setSelectedCategorie(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none text-sm appearance-none bg-white"
                >
                  <option value="">Toutes</option>
                  {categoriesData?.categories?.map((category: any) => (
                    <option key={category.id} value={category.name}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">Zone / Tri</label>
                <div className="grid grid-cols-2 gap-2">
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <select
                      value={selectedArea}
                      onChange={(e) => setSelectedArea(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none text-sm appearance-none bg-white"
                    >
                      <option value="">Toutes</option>
                      {areasData?.areas?.map((area: string) => (
                        <option key={area} value={area}>
                          {area}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="relative">
                    <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <select
                      value={`${sortBy}-${sortOrder}`}
                      onChange={(e) => {
                        const rawValue = e.target.value;
                        const separatorIndex = rawValue.lastIndexOf('-');
                        setSortBy(rawValue.slice(0, separatorIndex));
                        setSortOrder(Number(rawValue.slice(separatorIndex)));
                      }}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none text-sm appearance-none bg-white"
                    >
                      <option value="name-1">Nom A-Z</option>
                      <option value="category-1">Categorie A-Z</option>
                      <option value="area-1">Zone A-Z</option>
                      <option value="commentsCount--1">Plus commentees</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-3 flex gap-2">
              <button
                onClick={handleSearch}
                className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors text-sm font-medium"
              >
                Chercher
              </button>
              <button
                onClick={handleClearFilters}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
              >
                Effacer
              </button>
            </div>
          </div>
        </div>

        {loading && (
          <div className="text-center py-12">
            <div className="inline-block w-12 h-12 border-4 border-orange-200 border-t-orange-600 rounded-full animate-spin"></div>
            <p className="mt-4 text-gray-600">Chargement des recettes...</p>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
            <p className="text-red-800">Erreur: {error.message}</p>
          </div>
        )}

        {!loading && !error && recettes.length === 0 && (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
            <p className="text-gray-700 text-lg">Aucune recette trouvee</p>
            <p className="text-gray-500 text-sm mt-2">Modifiez les filtres ou ajoutez une recette locale.</p>
          </div>
        )}

        {!loading && !error && recettes.length > 0 && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {recettes.map((recette: RecipeItem) => (
                <RecetteCard
                  key={recette.id}
                  recette={recette}
                  onClick={() => setSelectedRecette(recette)}
                />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2">
                <button
                  onClick={() => setPage((currentPage) => Math.max(0, currentPage - 1))}
                  disabled={page === 0}
                  className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                <div className="flex items-center gap-1 flex-wrap justify-center">
                  {startPage > 0 && (
                    <>
                      <button
                        onClick={() => setPage(0)}
                        className="px-4 py-2 rounded-lg font-medium transition-all bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
                      >
                        1
                      </button>
                      {startPage > 1 && <span className="px-2 text-gray-400">...</span>}
                    </>
                  )}

                  {visiblePages.map((pageNumber) => (
                    <button
                      key={pageNumber}
                      onClick={() => setPage(pageNumber)}
                      className={`px-4 py-2 rounded-lg font-medium transition-all ${
                        page === pageNumber
                          ? 'bg-gradient-to-r from-orange-500 to-amber-600 text-white shadow-md'
                          : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {pageNumber + 1}
                    </button>
                  ))}

                  {endPage < totalPages && (
                    <>
                      {endPage < totalPages - 1 && <span className="px-2 text-gray-400">...</span>}
                      <button
                        onClick={() => setPage(totalPages - 1)}
                        className="px-4 py-2 rounded-lg font-medium transition-all bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
                      >
                        {totalPages}
                      </button>
                    </>
                  )}
                </div>

                <button
                  onClick={() => setPage((currentPage) => Math.min(totalPages - 1, currentPage + 1))}
                  disabled={!hasMore}
                  className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {selectedRecette && <RecetteModal recette={selectedRecette} onClose={() => setSelectedRecette(null)} />}
      {showAddModal && <AjouterRecetteModal onClose={() => setShowAddModal(false)} />}
    </div>
  );
}
