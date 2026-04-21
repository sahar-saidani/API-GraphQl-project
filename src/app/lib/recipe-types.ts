export interface RecipeAuthor {
  id: string;
  username?: string;
  fullName?: string;
  email?: string;
  website?: string;
  companyName?: string;
  avatar?: string;
}

export interface RecipeComment {
  id: string;
  body: string;
  email?: string;
  likes: number;
  author?: RecipeAuthor | null;
}

export interface RecipeIngredient {
  name: string;
  measure?: string;
  ingredient?: {
    id: string;
    name: string;
    description?: string;
    image?: string;
  } | null;
}

export interface RecipeItem {
  id: string;
  name: string;
  category?: string;
  area?: string;
  image?: string;
  youtube?: string;
  source?: string;
  tags: string[];
  instructions?: string[];
  ingredients: RecipeIngredient[];
  author?: RecipeAuthor | null;
  comments?: RecipeComment[];
  commentsCount: number;
  categoryInfo?: {
    id: string;
    name: string;
    description?: string;
    image?: string;
  } | null;
}
