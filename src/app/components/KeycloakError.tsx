import { AlertTriangle, ExternalLink, RefreshCw, Settings, Terminal } from 'lucide-react';
import { useState } from 'react';
import { DemoModeToggle } from './DemoModeToggle';
import { KeycloakSetupGuide } from './KeycloakSetupGuide';

interface KeycloakErrorProps {
  error: string;
  onEnableDemoMode?: () => void;
}

export function KeycloakError({ error, onEnableDemoMode }: KeycloakErrorProps) {
  const [showSetupGuide, setShowSetupGuide] = useState(false);

  if (showSetupGuide) {
    return <KeycloakSetupGuide />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
          <div className="bg-gradient-to-r from-red-500 to-orange-600 px-8 py-6">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-8 h-8 text-white" />
              <div>
                <h2 className="text-2xl font-bold text-white">Connexion Keycloak impossible</h2>
                <p className="text-red-100 text-sm mt-1">Le frontend React ne peut pas joindre le serveur d'identite.</p>
              </div>
            </div>
          </div>

          <div className="p-8 space-y-6">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-sm font-medium text-red-900 mb-1">Erreur</p>
              <p className="text-sm text-red-700 font-mono">{error}</p>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Terminal className="w-5 h-5 text-blue-600" />
                Verification rapide
              </h3>
              <div className="bg-gray-900 text-gray-100 rounded-lg p-4 font-mono text-sm overflow-x-auto">
                <div className="mb-2 text-green-400"># 1. Demarrer Keycloak</div>
                <div>npm.cmd run keycloak:up</div>
                <div className="mt-3 mb-2 text-green-400"># 2. Verifier le realm</div>
                <div>http://localhost:8080/realms/recette-realm</div>
                <div className="mt-3 mb-2 text-green-400"># 3. Lancer le frontend React</div>
                <div>npm.cmd run dev</div>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-semibold text-blue-900 mb-3">Points a verifier</h4>
              <ul className="space-y-2 text-sm text-blue-800">
                <li>Keycloak repond bien sur `http://localhost:8080`.</li>
                <li>Le realm est `recette-realm`.</li>
                <li>Le client public est `recette-spa`.</li>
                <li>Les redirections autorisees incluent `http://localhost:5173/*`.</li>
              </ul>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={() => window.location.reload()}
                className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 font-medium transition-all shadow-lg hover:shadow-xl"
              >
                <RefreshCw className="w-5 h-5" />
                Recharger
              </button>

              <button
                onClick={() => setShowSetupGuide(true)}
                className="flex items-center justify-center gap-2 px-6 py-3 bg-white text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-all border border-gray-300 shadow-sm"
              >
                <Settings className="w-5 h-5" />
                Guide de configuration
              </button>
            </div>

            <div className="border-t border-gray-200 pt-4">
              <a
                href="https://www.keycloak.org/getting-started/getting-started-docker"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 text-sm text-blue-600 hover:text-blue-700"
              >
                <ExternalLink className="w-4 h-4" />
                Documentation officielle Keycloak
              </a>
            </div>
          </div>
        </div>

        {onEnableDemoMode && <DemoModeToggle onEnableDemoMode={onEnableDemoMode} />}
      </div>
    </div>
  );
}
