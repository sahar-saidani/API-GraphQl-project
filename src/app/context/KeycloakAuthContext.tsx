import { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import { keycloak, keycloakConfig, keycloakInitOptions } from '../config/keycloak';
import type Keycloak from 'keycloak-js';

interface KeycloakAuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  token: string | null;
  userInfo: any | null;
  login: () => void;
  logout: () => void;
  keycloakInstance: Keycloak;
  refreshToken: () => Promise<boolean>;
  error: string | null;
  isKeycloakAvailable: boolean;
}

const KeycloakAuthContext = createContext<KeycloakAuthContextType | undefined>(undefined);

export function KeycloakAuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [token, setToken] = useState<string | null>(null);
  const [userInfo, setUserInfo] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isKeycloakAvailable, setIsKeycloakAvailable] = useState(false);

  const refreshToken = useCallback(async (): Promise<boolean> => {
    try {
      const refreshed = await keycloak.updateToken(30);
      if (refreshed) {
        setToken(keycloak.token || null);
        console.log('Token was successfully refreshed');
      }
      return true;
    } catch (error) {
      console.error('Failed to refresh token', error);
      return false;
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    let tokenRefreshInterval: ReturnType<typeof setInterval> | null = null;

    const checkKeycloakAvailability = async () => {
      try {
        const response = await fetch(`${keycloakConfig.url}/realms/${keycloakConfig.realm}`, {
          method: 'GET',
          mode: 'cors',
        });
        return response.ok;
      } catch (error) {
        console.error('Keycloak server not accessible:', error);
        return false;
      }
    };

    const initKeycloak = async () => {
      try {
        console.log('Checking Keycloak availability...');
        const available = await checkKeycloakAvailability();
        
        if (!mounted) return;

        if (!available) {
          console.warn(`Keycloak server is not available at ${keycloakConfig.url}`);
          setError('Keycloak server not accessible. Please make sure Keycloak is running.');
          setIsKeycloakAvailable(false);
          setIsLoading(false);
          return;
        }

        setIsKeycloakAvailable(true);
        console.log('Keycloak server is available. Initializing...');

        const authenticated = await Promise.race<boolean>([
          keycloak.init(keycloakInitOptions),
          new Promise<boolean>((_, reject) => {
            window.setTimeout(() => reject(new Error('Keycloak initialization timed out.')), 8000);
          }),
        ]);
        
        if (!mounted) return;

        console.log('Keycloak initialized. Authenticated:', authenticated);
        setIsAuthenticated(authenticated);
        setError(null);
        
        if (authenticated) {
          setToken(keycloak.token || null);
          
          // Load user info
          try {
            const userInfo = await keycloak.loadUserInfo();
            if (mounted) {
              console.log('User info loaded:', userInfo);
              setUserInfo(userInfo);
            }
          } catch (error) {
            console.error('Failed to load user info', error);
          }

          // Setup token refresh
          tokenRefreshInterval = setInterval(async () => {
            if (mounted) {
              await refreshToken();
            }
          }, 60000);
        }
      } catch (error: any) {
        console.error('Failed to initialize Keycloak', error);
        if (mounted) {
          setIsAuthenticated(false);
          setError(null);
          setIsKeycloakAvailable(true);
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    initKeycloak();

    return () => {
      mounted = false;
      if (tokenRefreshInterval) {
        clearInterval(tokenRefreshInterval);
      }
    };
  }, [refreshToken]);

  const login = useCallback(() => {
    if (!isKeycloakAvailable) {
      console.error('Cannot login: Keycloak is not available');
      return;
    }
    keycloak.login({
      redirectUri: window.location.origin,
    });
  }, [isKeycloakAvailable]);

  const logout = useCallback(() => {
    keycloak.logout({
      redirectUri: window.location.origin,
    });
    setIsAuthenticated(false);
    setToken(null);
    setUserInfo(null);
  }, []);

  return (
    <KeycloakAuthContext.Provider 
      value={{ 
        isAuthenticated, 
        isLoading, 
        token, 
        userInfo,
        login, 
        logout,
        keycloakInstance: keycloak,
        refreshToken,
        error,
        isKeycloakAvailable,
      }}
    >
      {children}
    </KeycloakAuthContext.Provider>
  );
}

export function useKeycloakAuth() {
  const context = useContext(KeycloakAuthContext);
  if (context === undefined) {
    throw new Error('useKeycloakAuth must be used within a KeycloakAuthProvider');
  }
  return context;
}
