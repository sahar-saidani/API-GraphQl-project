# Recette API GraphQL

Projet GraphQL securise avec Keycloak, persiste en MongoDB, avec un frontend React.

## Stack retenue

- API GraphQL Node.js + Express + Apollo Server
- MongoDB + Mongoose pour la persistence
- DataLoader pour reduire le N+1 sur les relations GraphQL
- Authentification Keycloak
- Frontend Vite + React

## Architecture

- [server.js](/C:/Users/ASUS/Documents/IGL4/Graph-ql/API-GraphQl-project/server.js) : API GraphQL, resolvers MongoDB, DataLoaders, subscriptions
- [db.js](/C:/Users/ASUS/Documents/IGL4/Graph-ql/API-GraphQl-project/db.js) : connexion MongoDB reutilisable
- [models/Recette.js](/C:/Users/ASUS/Documents/IGL4/Graph-ql/API-GraphQl-project/models/Recette.js) : schema recette et relations
- [auth/keycloak.js](/C:/Users/ASUS/Documents/IGL4/Graph-ql/API-GraphQl-project/auth/keycloak.js) : introspection des tokens Keycloak
- [importData.js](/C:/Users/ASUS/Documents/IGL4/Graph-ql/API-GraphQl-project/importData.js) : import des donnees externes vers MongoDB
- [src/app/App.tsx](/C:/Users/ASUS/Documents/IGL4/Graph-ql/API-GraphQl-project/src/app/App.tsx) : frontend React

## Fonctionnalites

- queries GraphQL sur `recettes`, `ingredients`, `categories`, `authors` et `comments`
- mutation `ajouterRecette` persistante en MongoDB
- subscription `nouvelleRecette`
- pagination, filtrage et tri
- authentification par Keycloak
- chargement des relations via DataLoader

## Configuration attendue

- MongoDB local sur `mongodb://localhost:27017/recettesDB`
- variable optionnelle `MONGODB_URI` pour changer l'URL Mongo
- realm Keycloak : `recette-realm`
- client public SPA : `recette-spa`
- client confidentiel API : `recette-api`
- secret API : `recette-api-secret`

## Demarrage local

1. Demarrer MongoDB.
2. Importer les donnees dans MongoDB :

```powershell
npm.cmd run import
```

3. Demarrer Keycloak :

```powershell
npm.cmd run keycloak:up
```

4. Demarrer l'API GraphQL :

```powershell
npm.cmd start
```

5. Demarrer le frontend React :

```powershell
npm.cmd run dev
```

## Endpoints

- frontend React : `http://localhost:5173`
- Keycloak : `http://localhost:8080`
- GraphQL HTTP : `http://localhost:4000/graphql`
- GraphQL WebSocket : `ws://localhost:4000/graphql`
- healthcheck : `http://localhost:4000/health`

## Comptes de demonstration

- `chefadmin / chef1234`
- `observer / observer123`

## Requetes utiles

```graphql
query {
  me {
    username
    roles
  }
}
```

```graphql
query {
  recettesPage(limit: 6, skip: 0, sortBy: "name", sortOrder: 1) {
    totalCount
    hasMore
    items {
      id
      name
      category
      area
      commentsCount
      author {
        fullName
      }
    }
  }
}
```
