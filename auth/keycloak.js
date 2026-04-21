const KEYCLOAK_BASE_URL = process.env.KEYCLOAK_BASE_URL || "http://localhost:8080";
const KEYCLOAK_REALM = process.env.KEYCLOAK_REALM || "recette-realm";
const KEYCLOAK_API_CLIENT_ID = process.env.KEYCLOAK_API_CLIENT_ID || "recette-api";
const KEYCLOAK_API_CLIENT_SECRET = process.env.KEYCLOAK_API_CLIENT_SECRET || "recette-api-secret";

const issuer = `${KEYCLOAK_BASE_URL}/realms/${KEYCLOAK_REALM}`;
const discoveryUrl = `${issuer}/.well-known/openid-configuration`;

let discoveryCache = null;

async function getDiscoveryDocument() {
  if (discoveryCache) {
    return discoveryCache;
  }

  const response = await fetch(discoveryUrl);
  if (!response.ok) {
    throw new Error("Impossible de recuperer la configuration OpenID de Keycloak.");
  }

  discoveryCache = await response.json();
  return discoveryCache;
}

function normalizeScopes(scope) {
  return typeof scope === "string" && scope.length > 0 ? scope.split(" ") : [];
}

function normalizeRoles(payload) {
  const realmRoles = payload?.realm_access?.roles;
  return Array.isArray(realmRoles) ? realmRoles : [];
}

async function introspectAccessToken(token) {
  if (!token) {
    throw new Error("Jeton d'acces manquant.");
  }

  const discovery = await getDiscoveryDocument();
  const params = new URLSearchParams({
    token,
    client_id: KEYCLOAK_API_CLIENT_ID,
    client_secret: KEYCLOAK_API_CLIENT_SECRET
  });

  const response = await fetch(discovery.introspection_endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: params.toString()
  });

  if (!response.ok) {
    throw new Error("Echec de l'introspection du token Keycloak.");
  }

  const payload = await response.json();
  if (!payload.active) {
    throw new Error("Token Keycloak inactif ou invalide.");
  }

  return {
    sub: payload.sub,
    clientId: payload.azp || payload.client_id || null,
    username: payload.preferred_username || null,
    fullName: payload.name || [payload.given_name, payload.family_name].filter(Boolean).join(" ") || null,
    roles: normalizeRoles(payload),
    scope: normalizeScopes(payload.scope)
  };
}

module.exports = {
  KEYCLOAK_BASE_URL,
  KEYCLOAK_REALM,
  KEYCLOAK_API_CLIENT_ID,
  KEYCLOAK_API_CLIENT_SECRET,
  issuer,
  discoveryUrl,
  getDiscoveryDocument,
  introspectAccessToken
};
