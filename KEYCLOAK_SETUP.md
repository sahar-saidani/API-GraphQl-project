# Configuration Keycloak

Le projet attend la configuration suivante :

- realm : `recette-realm`
- client SPA public : `recette-spa`
- client API confidentiel : `recette-api`
- secret du client API : `recette-api-secret`
- roles : `reader`, `writer`

## Demarrage

```powershell
npm.cmd run keycloak:up
```

Console admin :

- URL : `http://localhost:8080/admin`
- login : `admin`
- password : `admin`

## Redirect URIs du client SPA

- `http://localhost:5173/*`

## Post logout redirect URIs

- `http://localhost:5173/*`

## Web origins

- `http://localhost:5173`

## Utilisateurs de demo

- `chefadmin / chef1234`
- `observer / observer123`

## Verification

Le realm doit etre accessible ici :

```text
http://localhost:8080/realms/recette-realm
```
