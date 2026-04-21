import { useDemoAuth } from '../context/DemoAuthContext';
import { ChefHat, LogOut, User, AlertCircle } from 'lucide-react';

export function DemoHeader() {
  const { logout, userInfo } = useDemoAuth();

  const handleBackToKeycloak = () => {
    localStorage.removeItem('demoMode');
    window.location.reload();
  };

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      {/* Demo Mode Banner */}
      <div className="bg-gradient-to-r from-purple-500 to-indigo-600 text-white py-2 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 text-sm">
          <AlertCircle className="w-4 h-4" />
          <span className="font-medium">Mode Démo Activé</span>
          <span className="hidden sm:inline">- Aucune authentification Keycloak requise</span>
          <button
            onClick={handleBackToKeycloak}
            className="ml-4 px-3 py-1 bg-white/20 hover:bg-white/30 rounded text-xs font-medium transition-colors"
          >
            Retour à Keycloak
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-md">
              <ChefHat className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                Recettes API
                <span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs rounded-full font-semibold">
                  Démo
                </span>
              </h1>
              <p className="text-xs text-gray-500">Testeur GraphQL</p>
            </div>
          </div>

          {/* User Info */}
          <div className="flex items-center gap-4">
            {/* User Card */}
            <div className="hidden md:block">
              <div className="px-4 py-2 bg-gradient-to-r from-purple-50 to-indigo-50 rounded-lg border border-purple-200">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-indigo-500 flex items-center justify-center text-white font-semibold shadow-sm">
                    {userInfo?.preferred_username?.[0]?.toUpperCase() || 'D'}
                  </div>
                  <div className="text-sm">
                    <p className="font-semibold text-gray-900">
                      {userInfo?.name || 'Démo User'}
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

            {/* Roles */}
            <div className="hidden lg:flex items-center gap-2 px-3 py-2 bg-purple-50 rounded-lg border border-purple-200">
              <User className="w-4 h-4 text-purple-600" />
              <div className="text-xs">
                <p className="font-medium text-purple-900">Rôles</p>
                <div className="flex gap-1 mt-0.5">
                  {userInfo?.realm_access?.roles?.map((role: string) => (
                    <span key={role} className="px-1.5 py-0.5 bg-purple-200 text-purple-800 rounded">
                      {role}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            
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
