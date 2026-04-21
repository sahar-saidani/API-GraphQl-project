import { useMemo, useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { AJOUTER_RECETTE, GET_AUTHORS, GET_CATEGORIES, GET_ME, GET_RECETTES_PAGE } from '../lib/graphql-queries';
import { AlertCircle, Plus, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';

interface IngredientInput {
  name: string;
  measure: string;
}

interface AjouterRecetteModalProps {
  onClose: () => void;
}

export function AjouterRecetteModal({ onClose }: AjouterRecetteModalProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [area, setArea] = useState('');
  const [authorId, setAuthorId] = useState('');
  const [ingredients, setIngredients] = useState<IngredientInput[]>([{ name: '', measure: '' }]);
  const [instructions, setInstructions] = useState<string[]>(['']);

  const { data: meData } = useQuery(GET_ME);
  const { data: categoriesData } = useQuery(GET_CATEGORIES);
  const { data: authorsData } = useQuery(GET_AUTHORS, {
    variables: { limit: 30, skip: 0 },
  });

  const [ajouterRecette, { loading, error }] = useMutation(AJOUTER_RECETTE, {
    refetchQueries: [{ query: GET_RECETTES_PAGE }],
  });

  const canWrite = meData?.me?.roles?.includes('writer')
    || meData?.me?.scope?.includes('recipes:write')
    || meData?.me?.scope?.includes('social:write');

  const authors = useMemo(() => authorsData?.authors?.items || [], [authorsData]);

  const handleAddIngredient = () => {
    setIngredients((current) => [...current, { name: '', measure: '' }]);
  };

  const handleRemoveIngredient = (index: number) => {
    setIngredients((current) => current.filter((_, currentIndex) => currentIndex !== index));
  };

  const handleIngredientChange = (index: number, field: keyof IngredientInput, value: string) => {
    setIngredients((current) =>
      current.map((ingredient, currentIndex) =>
        currentIndex === index ? { ...ingredient, [field]: value } : ingredient,
      ),
    );
  };

  const handleAddInstruction = () => {
    setInstructions((current) => [...current, '']);
  };

  const handleRemoveInstruction = (index: number) => {
    setInstructions((current) => current.filter((_, currentIndex) => currentIndex !== index));
  };

  const handleInstructionChange = (index: number, value: string) => {
    setInstructions((current) =>
      current.map((instruction, currentIndex) => (currentIndex === index ? value : instruction)),
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validIngredients = ingredients
      .map((ingredient) => ({
        name: ingredient.name.trim(),
        measure: ingredient.measure.trim(),
      }))
      .filter((ingredient) => ingredient.name);

    const validInstructions = instructions.map((instruction) => instruction.trim()).filter(Boolean);

    if (!name.trim() || !category.trim() || !authorId || validIngredients.length === 0 || validInstructions.length === 0) {
      toast.error('Nom, categorie, auteur, ingredients et instructions sont requis');
      return;
    }

    try {
      await ajouterRecette({
        variables: {
          input: {
            name: name.trim(),
            category: category.trim(),
            area: area.trim() || undefined,
            authorId,
            ingredients: validIngredients,
            instructions: validInstructions,
          },
        },
      });
      toast.success('Recette ajoutee avec succes');
      onClose();
    } catch (mutationError) {
      console.error(mutationError);
      toast.error("Erreur lors de l'ajout de la recette");
    }
  };

  if (!canWrite) {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto">
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
        <div className="flex min-h-full items-center justify-center p-4">
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <button onClick={onClose} className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-lg">
              <X className="w-5 h-5" />
            </button>
            <div className="text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-8 h-8 text-red-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Permission refusee</h3>
              <p className="text-gray-600">
                Vous devez avoir le role `writer` ou le scope `recipes:write` pour creer une recette.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden">
          <div className="sticky top-0 bg-gradient-to-r from-orange-500 to-amber-600 px-6 py-5">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-white" />
            </button>
            <h2 className="text-2xl font-bold text-white">Ajouter une recette</h2>
            <p className="text-white/80 text-sm mt-1">Creation locale compatible avec le nouveau schema recette.</p>
          </div>

          <form onSubmit={handleSubmit} className="overflow-y-auto max-h-[calc(90vh-140px)]">
            <div className="p-6 space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Nom de la recette *</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none"
                    placeholder="Ex: Poulet au citron"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Categorie *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none bg-white"
                    required
                  >
                    <option value="">Selectionner une categorie</option>
                    {categoriesData?.categories?.map((entry: any) => (
                      <option key={entry.id} value={entry.name}>
                        {entry.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Zone culinaire</label>
                  <input
                    type="text"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none"
                    placeholder="Ex: French"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Auteur *</label>
                  <select
                    value={authorId}
                    onChange={(e) => setAuthorId(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none bg-white"
                    required
                  >
                    <option value="">Selectionner un auteur</option>
                    {authors.map((author: any) => (
                      <option key={author.id} value={author.id}>
                        {author.fullName || author.username} {author.companyName ? `- ${author.companyName}` : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="block text-sm font-medium text-gray-700">Ingredients *</label>
                  <button
                    type="button"
                    onClick={handleAddIngredient}
                    className="flex items-center gap-1 text-sm text-orange-700 hover:text-orange-800 font-medium"
                  >
                    <Plus className="w-4 h-4" />
                    Ajouter
                  </button>
                </div>

                <div className="space-y-2">
                  {ingredients.map((ingredient, index) => (
                    <div key={`ingredient-${index}`} className="grid gap-2 md:grid-cols-[1fr_220px_44px]">
                      <input
                        type="text"
                        value={ingredient.name}
                        onChange={(e) => handleIngredientChange(index, 'name', e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none text-sm"
                        placeholder="Ingredient"
                      />
                      <input
                        type="text"
                        value={ingredient.measure}
                        onChange={(e) => handleIngredientChange(index, 'measure', e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none text-sm"
                        placeholder="Mesure"
                      />
                      {ingredients.length > 1 ? (
                        <button
                          type="button"
                          onClick={() => handleRemoveIngredient(index)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      ) : (
                        <div />
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="block text-sm font-medium text-gray-700">Instructions *</label>
                  <button
                    type="button"
                    onClick={handleAddInstruction}
                    className="flex items-center gap-1 text-sm text-orange-700 hover:text-orange-800 font-medium"
                  >
                    <Plus className="w-4 h-4" />
                    Ajouter
                  </button>
                </div>

                <div className="space-y-2">
                  {instructions.map((instruction, index) => (
                    <div key={`instruction-${index}`} className="grid gap-2 md:grid-cols-[1fr_44px]">
                      <textarea
                        value={instruction}
                        onChange={(e) => handleInstructionChange(index, e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none text-sm resize-none"
                        rows={2}
                        placeholder={`Etape ${index + 1}`}
                      />
                      {instructions.length > 1 ? (
                        <button
                          type="button"
                          onClick={() => handleRemoveInstruction(index)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg h-fit"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      ) : (
                        <div />
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-800">{error.message}</p>
                </div>
              )}
            </div>

            <div className="sticky bottom-0 bg-gray-50 px-6 py-4 border-t border-gray-200 flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 font-medium transition-colors"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-4 py-2 bg-gradient-to-r from-orange-500 to-amber-600 text-white rounded-lg hover:from-orange-600 hover:to-amber-700 font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
              >
                {loading ? 'Ajout en cours...' : 'Publier la recette'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
