import { AlertCircle, CheckCircle, ExternalLink, Terminal } from 'lucide-react';

export function KeycloakSetupGuide() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 flex items-center justify-center p-4">
      <div className="max-w-3xl w-full">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
          <div className="bg-gradient-to-r from-red-500 to-orange-600 px-8 py-6">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-8 h-8 text-white" />
              <div>
                <h2 className="text-2xl font-bold text-white">Configuration Keycloak requise</h2>
                <p className="text-red-100 text-sm mt-1">Le frontend React attend le realm et le client du projet.</p>
              </div>
            </div>
          </div>

          <div className="p-8 space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Terminal className="w-5 h-5 text-blue-600" />
                Demarrage rapide
              </h3>
              <div className="bg-gray-900 text-gray-100 rounded-lg p-4 font-mono text-sm overflow-x-auto">
                <div className="mb-2 text-green-400"># 1. Demarrer Keycloak</div>
                <div>npm.cmd run keycloak:up</div>
                <div className="mt-3 mb-2 text-green-400"># 2. Ouvrir la console admin</div>
                <div>http://localhost:8080/admin</div>
                <div className="mt-3 mb-2 text-green-400"># 3. Realm attendu</div>
                <div>recette-realm</div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Parametres attendus</h3>
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg border border-blue-100">
                  <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold flex-shrink-0">1</div>
                  <div className="flex-1">
                    <p className="font-medium text-blue-900">Realm</p>
                    <p className="text-sm text-blue-700">`recette-realm`</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg border border-blue-100">
                  <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold flex-shrink-0">2</div>
                  <div className="flex-1">
                    <p className="font-medium text-blue-900">Client SPA public</p>
                    <p className="text-sm text-blue-700">`recette-spa` avec redirect URI `http://localhost:5173/*`</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg border border-blue-100">
                  <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold flex-shrink-0">3</div>
                  <div className="flex-1">
                    <p className="font-medium text-blue-900">Client API confidentiel</p>
                    <p className="text-sm text-blue-700">`recette-api` avec secret `recette-api-secret`</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg border border-blue-100">
                  <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold flex-shrink-0">4</div>
                  <div className="flex-1">
                    <p className="font-medium text-blue-900">Roles</p>
                    <p className="text-sm text-blue-700">`reader` et `writer`</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h4 className="font-semibold text-green-900 mb-2 flex items-center gap-2">
                <CheckCircle className="w-5 h-5" />
                Verification
              </h4>
              <p className="text-sm text-green-800">
                Quand Keycloak est pret, recharge la page React sur `http://localhost:5173`.
              </p>
            </div>

            <div className="border-t border-gray-200 pt-6">
              <a
                href="https://www.keycloak.org/getting-started/getting-started-docker"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 font-medium transition-all shadow-lg hover:shadow-xl"
              >
                <ExternalLink className="w-5 h-5" />
                Documentation officielle Keycloak
              </a>
            </div>
          </div>
        </div>

        <div className="text-center mt-6">
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-2 bg-white text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors border border-gray-300 shadow-sm"
          >
            Recharger la page
          </button>
        </div>
      </div>
    </div>
  );
}
