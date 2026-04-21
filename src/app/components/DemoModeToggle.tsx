import { Rocket, Shield } from 'lucide-react';

interface DemoModeToggleProps {
  onEnableDemoMode: () => void;
}

export function DemoModeToggle({ onEnableDemoMode }: DemoModeToggleProps) {
  return (
    <div className="mt-8 p-6 bg-gradient-to-br from-purple-50 to-indigo-50 border border-purple-200 rounded-xl">
      <div className="flex items-start gap-4">
        <div className="p-3 bg-purple-100 rounded-lg">
          <Rocket className="w-6 h-6 text-purple-600" />
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Mode Démo disponible
          </h3>
          <p className="text-sm text-gray-600 mb-4">
            Vous pouvez tester l'application sans Keycloak en utilisant une authentification simulée. 
            Les fonctionnalités seront identiques, mais sans la sécurité Keycloak.
          </p>
          <button
            onClick={onEnableDemoMode}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-lg hover:from-purple-600 hover:to-indigo-700 font-medium transition-all shadow-md hover:shadow-lg text-sm"
          >
            <Rocket className="w-4 h-4" />
            Activer le Mode Démo
          </button>
          <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
            <Shield className="w-3 h-3" />
            Recommandé uniquement pour les tests locaux
          </p>
        </div>
      </div>
    </div>
  );
}
