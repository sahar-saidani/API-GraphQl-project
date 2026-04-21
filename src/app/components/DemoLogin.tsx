import { useDemoAuth } from '../context/DemoAuthContext';
import { ChefHat, LogIn, AlertCircle, ArrowLeft } from 'lucide-react';

export function DemoLogin() {
  const { login } = useDemoAuth();

  const handleBackToKeycloak = () => {
    localStorage.removeItem('demoMode');
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-indigo-50 to-blue-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo/Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 mb-4 shadow-lg">
            <ChefHat className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Recettes API
          </h1>
          <p className="text-gray-600">
            Mode Démo - Testeur GraphQL
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-2">
              <div className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded-full font-semibold">
                MODE DÉMO
              </div>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Connexion Démo
            </h2>
            <p className="text-sm text-gray-600">
              Testez l'application sans configuration Keycloak
            </p>
          </div>

          {/* Demo Info */}
          <div className="mb-6 p-4 bg-purple-50 border border-purple-200 rounded-lg">
            <div className="flex items-start gap-2 mb-3">
              <AlertCircle className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-purple-900">
                <p className="font-semibold mb-1">Mode Démo Activé</p>
                <p className="text-purple-700">
                  Vous allez vous connecter avec un utilisateur de démonstration. 
                  Toutes les fonctionnalités sont disponibles.
                </p>
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-purple-200">
              <p className="text-xs text-purple-800 font-medium mb-2">Informations de connexion :</p>
              <div className="space-y-1 text-xs text-purple-700">
                <p><strong>Utilisateur :</strong> demo_user</p>
                <p><strong>Nom :</strong> Démo User</p>
                <p><strong>Rôles :</strong> writer, reader</p>
                <p><strong>Permissions :</strong> Complètes</p>
              </div>
            </div>
          </div>

          {/* Login Button */}
          <button
            onClick={login}
            className="w-full bg-gradient-to-r from-purple-500 to-indigo-600 text-white py-3 px-4 rounded-lg font-medium hover:from-purple-600 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 transition-all flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
          >
            <LogIn className="w-5 h-5" />
            Se connecter en Mode Démo
          </button>

          {/* Back to Keycloak */}
          <button
            onClick={handleBackToKeycloak}
            className="w-full mt-4 flex items-center justify-center gap-2 px-4 py-2 text-sm text-gray-700 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors border border-gray-300"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour à Keycloak
          </button>
        </div>

        {/* Configuration Info */}
        <div className="text-center mt-6 space-y-2">
          <p className="text-sm text-gray-500">
            API GraphQL • http://localhost:4000/graphql
          </p>
          <p className="text-xs text-purple-600 font-medium">
            🚀 Mode Démo - Aucune configuration requise
          </p>
        </div>
      </div>
    </div>
  );
}
