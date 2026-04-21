import { useKeycloakAuth } from '../context/KeycloakAuthContext';
import { useQuery } from '@apollo/client/react';
import { GET_ME } from '../lib/graphql-queries';
import { ChefHat, LogOut, User, Shield, KeyRound } from 'lucide-react';

export function KeycloakHeader() {
  const { logout, userInfo, keycloakInstance } = useKeycloakAuth();
  const { data } = useQuery(GET_ME);

  // Obtenir les rôles depuis Keycloak
  const keycloakRoles = keycloakInstance.realmAccess?.roles || [];
  const clientRoles = keycloakInstance.resourceAccess?.[keycloakInstance.clientId || '']?.roles || [];

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center shadow-md">
              <ChefHat className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                Recettes API
                <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full font-semibold">
                  Keycloak
                </span>
              </h1>
              <p className="text-xs text-gray-500">Testeur GraphQL</p>
            </div>
          </div>

          {/* User Info */}
          <div className="flex items-center gap-4">
            {/* User Card */}
            <div className="hidden md:block">
              <div className="px-4 py-2 bg-gradient-to-r from-orange-50 to-amber-50 rounded-lg border border-orange-200">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center text-white font-semibold shadow-sm">
                    {userInfo?.preferred_username?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <div className="text-sm">
                    <p className="font-semibold text-gray-900">
                      {userInfo?.name || userInfo?.preferred_username || 'Utilisateur'}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      {userInfo?.email && (
                        <span>{userInfo.email}</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Roles Indicator */}
            {(data?.me || keycloakRoles.length > 0) && (
              <div className="hidden lg:flex items-center gap-2 px-3 py-2 bg-blue-50 rounded-lg border border-blue-200">
                <Shield className="w-4 h-4 text-blue-600" />
                <div className="text-xs">
                  <p className="font-medium text-blue-900">Rôles</p>
                  <div className="flex gap-1 mt-0.5">
                    {data?.me?.roles?.map((role: string) => (
                      <span key={role} className="px-1.5 py-0.5 bg-blue-200 text-blue-800 rounded">
                        {role}
                      </span>
                    )) || keycloakRoles.slice(0, 2).map((role: string) => (
                      <span key={role} className="px-1.5 py-0.5 bg-blue-200 text-blue-800 rounded">
                        {role}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
            
            {/* Logout Button */}
            <button
              onClick={logout}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition-colors border border-red-200"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Déconnexion</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
