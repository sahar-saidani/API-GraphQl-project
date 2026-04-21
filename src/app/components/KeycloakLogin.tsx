import { useKeycloakAuth } from '../context/KeycloakAuthContext';
import { ChefHat, Lock, Shield, LogIn, Loader2, Settings } from 'lucide-react';
import { useState } from 'react';
import { KeycloakSetupGuide } from './KeycloakSetupGuide';

export function KeycloakLogin() {
  const { login, isLoading } = useKeycloakAuth();
  const [showSetupGuide, setShowSetupGuide] = useState(false);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 flex items-center justify-center p-4">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-orange-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600 text-lg">Vérification de l'authentification...</p>
          <p className="text-gray-500 text-sm mt-2">Connexion à Keycloak...</p>
        </div>
      </div>
    );
  }

  if (showSetupGuide) {
    return <KeycloakSetupGuide />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo/Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-orange-500 to-amber-600 mb-4 shadow-lg">
            <ChefHat className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Recettes API
          </h1>
          <p className="text-gray-600">
            Testeur GraphQL avec Keycloak
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="w-5 h-5 text-orange-600" />
              <h2 className="text-xl font-semibold text-gray-900">
                Authentification Sécurisée
              </h2>
            </div>
            <p className="text-sm text-gray-600">
              Connectez-vous via Keycloak pour accéder à l'API
            </p>
          </div>

          {/* Keycloak Features */}
          <div className="space-y-3 mb-6">
            <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg border border-blue-100">
              <Lock className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-blue-900">
                  Single Sign-On (SSO)
                </p>
                <p className="text-xs text-blue-700">
                  Authentification centralisée et sécurisée
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg border border-green-100">
              <Shield className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-green-900">
                  Gestion des Rôles
                </p>
                <p className="text-xs text-green-700">
                  Permissions basées sur vos rôles Keycloak
                </p>
              </div>
            </div>
          </div>

          {/* Login Button */}
          <button
            onClick={login}
            className="w-full bg-gradient-to-r from-orange-500 to-amber-600 text-white py-3 px-4 rounded-lg font-medium hover:from-orange-600 hover:to-amber-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 transition-all flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
          >
            <LogIn className="w-5 h-5" />
            Se connecter avec Keycloak
          </button>

          {/* Info Box */}
          <div className="mt-6 p-4 bg-amber-50 border border-amber-100 rounded-lg">
            <p className="text-xs text-amber-900 leading-relaxed">
              <strong>Configuration requise :</strong> Assurez-vous que Keycloak est configuré avec le realm et le client appropriés. Les tokens JWT seront automatiquement gérés.
            </p>
          </div>

          {/* Setup Guide Link */}
          <button
            onClick={() => setShowSetupGuide(true)}
            className="w-full mt-4 flex items-center justify-center gap-2 px-4 py-2 text-sm text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors border border-blue-200"
          >
            <Settings className="w-4 h-4" />
            Guide de Configuration Keycloak
          </button>
        </div>

        {/* Configuration Info */}
        <div className="text-center mt-6 space-y-2">
          <p className="text-sm text-gray-500">
            API GraphQL • http://localhost:4000/graphql
          </p>
          <p className="text-xs text-gray-400">
            Keycloak • http://localhost:8080
          </p>
        </div>
      </div>
    </div>
  );
}