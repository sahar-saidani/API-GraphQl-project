import { ApolloProvider } from '@apollo/client/react';
import { Toaster } from 'sonner';
import { useState, useEffect } from 'react';
import { client } from './lib/apollo-client-keycloak';
import { KeycloakAuthProvider, useKeycloakAuth } from './context/KeycloakAuthContext';
import { DemoAuthProvider, useDemoAuth } from './context/DemoAuthContext';
import { KeycloakLogin } from './components/KeycloakLogin';
import { KeycloakError } from './components/KeycloakError';
import { Dashboard } from './components/Dashboard';
import { DemoLogin } from './components/DemoLogin';
import { DemoHeader } from './components/DemoHeader';

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-orange-50 text-gray-900">
      <div className="text-center p-6">
        <p className="text-xl font-semibold">Chargement de l'application...</p>
        <p className="text-sm text-gray-600 mt-2">Initialisation de Keycloak et du client GraphQL.</p>
      </div>
    </div>
  );
}

function KeycloakAppContent() {
  const { isAuthenticated, isLoading, error, isKeycloakAvailable } = useKeycloakAuth();
  const [useDemoMode, setUseDemoMode] = useState(false);

  // Check localStorage for demo mode preference
  useEffect(() => {
    const demoModeEnabled = localStorage.getItem('demoMode') === 'true';
    if (demoModeEnabled) {
      setUseDemoMode(true);
    }
  }, []);

  const enableDemoMode = () => {
    localStorage.setItem('demoMode', 'true');
    setUseDemoMode(true);
  };

  if (useDemoMode) {
    return <DemoApp />;
  }

  // Show error screen if Keycloak is not available or there's an error
  if (!isLoading && (!isKeycloakAvailable || error)) {
    return <KeycloakError error={error || 'Keycloak server not accessible'} onEnableDemoMode={enableDemoMode} />;
  }

  if (isLoading) {
    return <LoadingScreen />;
  }

  // Show login or dashboard based on authentication
  return isAuthenticated ? <Dashboard /> : <KeycloakLogin />;
}

function DemoApp() {
  return (
    <DemoAuthProvider>
      <DemoAppContent />
    </DemoAuthProvider>
  );
}

function DemoAppContent() {
  const { isAuthenticated } = useDemoAuth();
  
  return isAuthenticated ? (
    <>
      <DemoHeader />
      <Dashboard hideHeader={true} />
    </>
  ) : (
    <DemoLogin />
  );
}

export default function App() {
  return (
    <ApolloProvider client={client}>
      <KeycloakAuthProvider>
        <KeycloakAppContent />
        <Toaster position="top-right" richColors />
      </KeycloakAuthProvider>
    </ApolloProvider>
  );
}
