import { gql } from '@apollo/client/core';

export const GET_RECETTES_PAGE = gql`
  query GetRecettesPage(
    $search: String
    $categorie: String
    $ingredient: String
    $area: String
    $authorId: ID
    $limit: Int
    $skip: Int
    $sortBy: String
    $sortOrder: Int
  ) {
    recettesPage(
      search: $search
      categorie: $categorie
      ingredient: $ingredient
      area: $area
      authorId: $authorId
      limit: $limit
      skip: $skip
      sortBy: $sortBy
      sortOrder: $sortOrder
    ) {
      items {
        id
        name
        category
        area
        image
        tags
        commentsCount
        ingredients {
          name
          measure
        }
        author {
          id
          username
          fullName
          email
          companyName
          avatar
        }
      }
      totalCount
      limit
      skip
      hasMore
    }
  }
`;

export const GET_RECETTE = gql`
  query GetRecette($id: ID!) {
    recette(id: $id) {
      id
      name
      category
      area
      image
      youtube
      source
      tags
      instructions
      commentsCount
      categoryInfo {
        id
        name
        description
        image
      }
      ingredients {
        name
        measure
        ingredient {
          id
          name
          description
          image
        }
      }
      author {
        id
        username
        fullName
        email
        website
        companyName
        avatar
      }
      comments {
        id
        body
        email
        likes
        author {
          id
          username
          fullName
          email
          avatar
        }
      }
    }
  }
`;

export const GET_CATEGORIES = gql`
  query GetCategories {
    categories {
      id
      name
    }
  }
`;

export const GET_AREAS = gql`
  query GetAreas {
    areas
  }
`;

export const GET_AUTHORS = gql`
  query GetAuthors($limit: Int, $skip: Int, $search: String) {
    authors(limit: $limit, skip: $skip, search: $search) {
      items {
        id
        username
        fullName
        email
        companyName
        avatar
      }
      totalCount
      hasMore
    }
  }
`;

export const GET_ME = gql`
  query GetMe {
    me {
      sub
      clientId
      username
      fullName
      roles
      scope
    }
  }
`;

export const AJOUTER_RECETTE = gql`
  mutation AjouterRecette($input: RecetteInput!) {
    ajouterRecette(input: $input) {
      id
      name
      category
      area
      image
      commentsCount
      tags
      ingredients {
        name
        measure
      }
      author {
        id
        fullName
        avatar
      }
    }
  }
`;

export const NOUVELLE_RECETTE_SUBSCRIPTION = gql`
  subscription NouvelleRecette {
    nouvelleRecette {
      id
      name
      category
      area
      commentsCount
    }
  }
`;
