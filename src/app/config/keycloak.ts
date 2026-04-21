import Keycloak from 'keycloak-js';

const keycloakUrl = import.meta.env.VITE_KEYCLOAK_URL || 'http://localhost:8080';
const keycloakRealm = import.meta.env.VITE_KEYCLOAK_REALM || 'recette-realm';
const keycloakClientId = import.meta.env.VITE_KEYCLOAK_CLIENT_ID || 'recette-spa';

export const keycloakConfig = {
  url: keycloakUrl,
  realm: keycloakRealm,
  clientId: keycloakClientId,
};

export const keycloak = new Keycloak(keycloakConfig);

export const keycloakInitOptions = {
  onLoad: 'check-sso' as const,
  checkLoginIframe: false,
  pkceMethod: 'S256' as const,
  enableLogging: true,
  messageReceiveTimeout: 10000,
  flow: 'standard' as const,
};
