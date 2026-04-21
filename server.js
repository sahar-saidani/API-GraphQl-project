const http = require("http");
const express = require("express");
const cors = require("cors");
const DataLoader = require("dataloader");
const { ApolloServer, AuthenticationError, gql } = require("apollo-server-express");
const { PubSub } = require("graphql-subscriptions");
const { SubscriptionServer } = require("subscriptions-transport-ws");
const { execute, subscribe } = require("graphql");
const { makeExecutableSchema } = require("@graphql-tools/schema");

const { introspectAccessToken, issuer } = require("./auth/keycloak");
const { mongoose, mongoURL, connectDatabase } = require("./db");
const Category = require("./models/Category");
const Ingredient = require("./models/Ingredient");
const Recette = require("./models/Recette");
const RecipeAuthor = require("./models/RecipeAuthor");
const RecipeComment = require("./models/RecipeComment");

const GRAPHQL_PORT = Number(process.env.PORT || 4000);
const pubsub = new PubSub();
const RECETTE_AJOUTEE = "RECETTE_AJOUTEE";

const typeDefs = gql`
  type Ingredient {
    id: ID!
    name: String!
    description: String
    type: String
    image: String
  }

  type RecipeIngredient {
    name: String!
    measure: String
    ingredient: Ingredient
  }

  type Category {
    id: ID!
    name: String!
    description: String
    image: String
    recipes: [Recipe!]!
  }

  type RecipeAuthor {
    id: ID!
    username: String
    fullName: String
    email: String
    website: String
    companyName: String
    avatar: String
    recipes: [Recipe!]!
    comments: [RecipeComment!]!
  }

  type RecipeComment {
    id: ID!
    body: String!
    email: String
    likes: Int!
    author: RecipeAuthor
  }

  type Recipe {
    id: ID!
    name: String!
    category: String
    area: String
    instructions: [String!]!
    image: String
    youtube: String
    source: String
    tags: [String!]!
    ingredients: [RecipeIngredient!]!
    categoryInfo: Category
    author: RecipeAuthor
    comments: [RecipeComment!]!
    commentsCount: Int!
  }

  type AuthenticatedUser {
    sub: String!
    clientId: String
    username: String
    fullName: String
    roles: [String!]!
    scope: [String!]!
    issuer: String!
  }

  type RecipePage {
    items: [Recipe!]!
    totalCount: Int!
    limit: Int!
    skip: Int!
    hasMore: Boolean!
  }

  type IngredientPage {
    items: [Ingredient!]!
    totalCount: Int!
    limit: Int!
    skip: Int!
    hasMore: Boolean!
  }

  type AuthorPage {
    items: [RecipeAuthor!]!
    totalCount: Int!
    limit: Int!
    skip: Int!
    hasMore: Boolean!
  }

  input IngredientInput {
    name: String!
    measure: String
  }

  input RecetteInput {
    name: String!
    category: String!
    area: String
    authorId: ID!
    ingredients: [IngredientInput!]!
    instructions: [String!]!
  }

  type Query {
    recettesPage(
      search: String
      categorie: String
      ingredient: String
      area: String
      authorId: ID
      limit: Int
      skip: Int
      sortBy: String
      sortOrder: Int
    ): RecipePage!
    recette(id: ID!): Recipe
    categories: [Category!]!
    ingredients(limit: Int, skip: Int, search: String): IngredientPage!
    authors(limit: Int, skip: Int, search: String): AuthorPage!
    areas: [String!]!
    me: AuthenticatedUser!
  }

  type Mutation {
    ajouterRecette(input: RecetteInput!): Recipe
  }

  type Subscription {
    nouvelleRecette: Recipe
  }
`;

async function parseAuthorizationHeader(authorizationHeader) {
  if (!authorizationHeader) {
    throw new AuthenticationError("Jeton d'acces manquant.");
  }

  const [scheme, token] = authorizationHeader.split(" ");
  if (scheme !== "Bearer" || !token) {
    throw new AuthenticationError("Format d'autorisation invalide.");
  }

  try {
    const user = await introspectAccessToken(token);
    return {
      ...user,
      issuer
    };
  } catch (error) {
    throw new AuthenticationError(error.message);
  }
}

function requireAuth(user) {
  if (!user) {
    throw new AuthenticationError("Authentification requise.");
  }

  return user;
}

function canWrite(user) {
  return (
    user.roles.includes("writer") ||
    user.scope.includes("recipes:write") ||
    user.scope.includes("social:write")
  );
}

function normalizePagingArgs(limit = 10, skip = 0, sortBy = "name", sortOrder = 1) {
  return {
    limit: Math.min(Math.max(limit, 1), 24),
    skip: Math.max(skip, 0),
    sortBy: sortBy || "name",
    sortOrder: sortOrder === -1 ? -1 : 1
  };
}

function escapeRegex(value) {
  return String(value || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizeObjectId(value) {
  if (!value) {
    return null;
  }

  if (typeof value === "string") {
    return value;
  }

  if (typeof value === "object" && value._id) {
    return String(value._id);
  }

  if (typeof value.toString === "function") {
    return value.toString();
  }

  return null;
}

function toSlug(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-");
}

function ingredientImage(name) {
  return `https://www.themealdb.com/images/ingredients/${String(name).replace(/\s+/g, "_")}-small.png`;
}

function buildSort(sortBy, sortOrder) {
  const fields = {
    name: "name",
    category: "categoryName",
    area: "area",
    commentsCount: "commentsCount"
  };

  return {
    [fields[sortBy] || "name"]: sortOrder
  };
}

function buildRecipeFilter(args) {
  const filter = {};

  if (args.categorie) {
    filter.categoryName = args.categorie;
  }

  if (args.area) {
    filter.area = args.area;
  }

  if (args.authorId) {
    filter.author = args.authorId;
  }

  if (args.ingredient) {
    filter.ingredientNames = { $regex: escapeRegex(args.ingredient), $options: "i" };
  }

  if (args.search) {
    const searchRegex = { $regex: escapeRegex(args.search), $options: "i" };
    filter.$or = [
      { name: searchRegex },
      { categoryName: searchRegex },
      { area: searchRegex },
      { ingredientNames: searchRegex },
      { authorName: searchRegex },
      { instructions: searchRegex }
    ];
  }

  return filter;
}

function buildIngredientFilter(search) {
  if (!search) {
    return {};
  }

  const regex = { $regex: escapeRegex(search), $options: "i" };
  return {
    $or: [
      { name: regex },
      { description: regex },
      { type: regex }
    ]
  };
}

function buildAuthorFilter(search) {
  if (!search) {
    return {};
  }

  const regex = { $regex: escapeRegex(search), $options: "i" };
  return {
    $or: [
      { fullName: regex },
      { username: regex },
      { email: regex },
      { companyName: regex }
    ]
  };
}

function serializeCategory(category) {
  if (!category) {
    return null;
  }

  return {
    id: String(category._id),
    name: category.name,
    description: category.description,
    image: category.image
  };
}

function serializeIngredient(ingredient) {
  if (!ingredient) {
    return null;
  }

  return {
    id: String(ingredient._id),
    name: ingredient.name,
    description: ingredient.description,
    type: ingredient.type,
    image: ingredient.image
  };
}

function serializeAuthor(author) {
  if (!author) {
    return null;
  }

  return {
    id: String(author._id),
    username: author.username,
    fullName: author.fullName,
    email: author.email,
    website: author.website,
    companyName: author.companyName,
    avatar: author.avatar
  };
}

function serializeComment(comment) {
  if (!comment) {
    return null;
  }

  const authorId = normalizeObjectId(comment.author);
  const serializedAuthor = comment.author && typeof comment.author === "object" && comment.author._id
    ? serializeAuthor(comment.author)
    : null;

  return {
    id: String(comment._id),
    body: comment.body,
    email: comment.email,
    likes: comment.likes,
    author: serializedAuthor,
    _authorId: authorId
  };
}

function serializeRecipeIngredient(entry) {
  const ingredientId = normalizeObjectId(entry.ingredient);
  const serializedIngredient =
    entry.ingredient && typeof entry.ingredient === "object" && entry.ingredient._id
      ? serializeIngredient(entry.ingredient)
      : null;

  return {
    name: entry.name,
    measure: entry.measure,
    ingredient: serializedIngredient,
    _ingredientId: ingredientId
  };
}

function serializeRecipe(recipe) {
  if (!recipe) {
    return null;
  }

  const categoryId = normalizeObjectId(recipe.category);
  const authorId = normalizeObjectId(recipe.author);
  const commentIds = Array.isArray(recipe.comments)
    ? recipe.comments.map((comment) => normalizeObjectId(comment)).filter(Boolean)
    : [];

  const serializedCategory =
    recipe.category && typeof recipe.category === "object" && recipe.category._id
      ? serializeCategory(recipe.category)
      : null;
  const serializedAuthor =
    recipe.author && typeof recipe.author === "object" && recipe.author._id
      ? serializeAuthor(recipe.author)
      : null;
  const serializedComments = Array.isArray(recipe.comments)
    ? recipe.comments
      .filter((comment) => comment && typeof comment === "object" && comment._id)
      .map(serializeComment)
    : [];

  return {
    id: String(recipe._id),
    name: recipe.name,
    category: recipe.categoryName,
    area: recipe.area,
    instructions: Array.isArray(recipe.instructions) ? recipe.instructions : [],
    image: recipe.image,
    youtube: recipe.youtube,
    source: recipe.source,
    tags: Array.isArray(recipe.tags) ? recipe.tags : [],
    ingredients: Array.isArray(recipe.ingredients) ? recipe.ingredients.map(serializeRecipeIngredient) : [],
    categoryInfo: serializedCategory,
    author: serializedAuthor,
    comments: serializedComments,
    commentsCount: Number(recipe.commentsCount || commentIds.length || 0),
    _categoryId: categoryId,
    _authorId: authorId,
    _commentIds: commentIds
  };
}

function paginate(items, limit, skip, totalCount) {
  return {
    items,
    totalCount,
    limit,
    skip,
    hasMore: skip + items.length < totalCount
  };
}

async function safeDbCall(work) {
  try {
    return await work();
  } catch (error) {
    throw new Error(`Erreur MongoDB: ${error.message}`);
  }
}

function createEntityLoader(Model, serializer = (doc) => doc) {
  return new DataLoader(async (ids) => {
    const docs = await Model.find({ _id: { $in: ids } }).lean();
    const mapped = new Map(docs.map((doc) => [String(doc._id), serializer(doc)]));
    return ids.map((id) => mapped.get(String(id)) || null);
  });
}

function createRecipesByForeignKeyLoader(field) {
  return new DataLoader(async (ids) => {
    const docs = await Recette.find({ [field]: { $in: ids } })
      .sort({ name: 1 })
      .lean();

    const groups = new Map(ids.map((id) => [String(id), []]));
    for (const doc of docs) {
      const key = normalizeObjectId(doc[field]);
      if (groups.has(key)) {
        groups.get(key).push(serializeRecipe(doc));
      }
    }

    return ids.map((id) => groups.get(String(id)) || []);
  });
}

function createCommentsByAuthorLoader() {
  return new DataLoader(async (ids) => {
    const docs = await RecipeComment.find({ author: { $in: ids } })
      .sort({ createdAt: -1, _id: -1 })
      .lean();

    const groups = new Map(ids.map((id) => [String(id), []]));
    for (const doc of docs) {
      const key = normalizeObjectId(doc.author);
      if (groups.has(key)) {
        groups.get(key).push(serializeComment(doc));
      }
    }

    return ids.map((id) => groups.get(String(id)) || []);
  });
}

function createLoaders() {
  return {
    categoryById: createEntityLoader(Category, serializeCategory),
    authorById: createEntityLoader(RecipeAuthor, serializeAuthor),
    ingredientById: createEntityLoader(Ingredient, serializeIngredient),
    commentById: createEntityLoader(RecipeComment, serializeComment),
    recipesByCategoryId: createRecipesByForeignKeyLoader("category"),
    recipesByAuthorId: createRecipesByForeignKeyLoader("author"),
    commentsByAuthorId: createCommentsByAuthorLoader()
  };
}

const resolvers = {
  Query: {
    recettesPage: async (_, args, context) => {
      requireAuth(context.user);

      return safeDbCall(async () => {
        const { limit, skip, sortBy, sortOrder } = normalizePagingArgs(
          args.limit,
          args.skip,
          args.sortBy,
          args.sortOrder
        );
        const filter = buildRecipeFilter(args);
        const [docs, totalCount] = await Promise.all([
          Recette.find(filter)
            .sort(buildSort(sortBy, sortOrder))
            .skip(skip)
            .limit(limit)
            .lean(),
          Recette.countDocuments(filter)
        ]);

        return paginate(docs.map(serializeRecipe), limit, skip, totalCount);
      });
    },
    recette: async (_, { id }, context) => {
      requireAuth(context.user);

      return safeDbCall(async () => {
        const doc = await Recette.findById(id).lean();
        return serializeRecipe(doc);
      });
    },
    categories: async (_, __, context) => {
      requireAuth(context.user);

      return safeDbCall(async () => {
        const docs = await Category.find({})
          .sort({ name: 1 })
          .lean();

        return docs.map(serializeCategory);
      });
    },
    ingredients: async (_, args, context) => {
      requireAuth(context.user);

      return safeDbCall(async () => {
        const { limit, skip } = normalizePagingArgs(args.limit || 12, args.skip || 0, "name", 1);
        const filter = buildIngredientFilter(args.search);
        const [docs, totalCount] = await Promise.all([
          Ingredient.find(filter)
            .sort({ name: 1 })
            .skip(skip)
            .limit(limit)
            .lean(),
          Ingredient.countDocuments(filter)
        ]);

        return paginate(docs.map(serializeIngredient), limit, skip, totalCount);
      });
    },
    authors: async (_, args, context) => {
      requireAuth(context.user);

      return safeDbCall(async () => {
        const { limit, skip } = normalizePagingArgs(args.limit || 12, args.skip || 0, "fullName", 1);
        const filter = buildAuthorFilter(args.search);
        const [docs, totalCount] = await Promise.all([
          RecipeAuthor.find(filter)
            .sort({ fullName: 1, username: 1 })
            .skip(skip)
            .limit(limit)
            .lean(),
          RecipeAuthor.countDocuments(filter)
        ]);

        return paginate(docs.map(serializeAuthor), limit, skip, totalCount);
      });
    },
    areas: async (_, __, context) => {
      requireAuth(context.user);

      return safeDbCall(async () => {
        const areas = await Recette.distinct("area", { area: { $nin: [null, ""] } });
        return areas.sort((left, right) => left.localeCompare(right, "fr", { sensitivity: "base" }));
      });
    },
    me: async (_, __, context) => requireAuth(context.user)
  },
  Mutation: {
    ajouterRecette: async (_, { input }, context) => {
      const user = requireAuth(context.user);

      if (!canWrite(user)) {
        throw new AuthenticationError("Vous n'avez pas le droit d'ajouter une recette.");
      }

      return safeDbCall(async () => {
        const author = await RecipeAuthor.findById(input.authorId).lean();
        if (!author) {
          throw new Error("Auteur introuvable.");
        }

        let category = await Category.findOne({ name: input.category }).lean();
        if (!category) {
          category = await Category.create({
            externalId: toSlug(input.category),
            name: input.category,
            description: null,
            image: null
          });
          category = category.toObject();
        }

        const ingredientEntries = [];
        for (const item of input.ingredients) {
          let ingredient = await Ingredient.findOne({ name: item.name }).lean();
          if (!ingredient) {
            ingredient = await Ingredient.create({
              externalId: toSlug(item.name),
              name: item.name,
              description: null,
              type: null,
              image: ingredientImage(item.name)
            });
            ingredient = ingredient.toObject();
          }

          ingredientEntries.push({
            ingredient: ingredient._id,
            name: ingredient.name,
            measure: item.measure || null
          });
        }

        const createdRecipe = await Recette.create({
          externalId: `local-${Date.now()}`,
          name: input.name,
          category: category._id,
          categoryName: category.name,
          area: input.area || null,
          instructions: input.instructions.filter(Boolean),
          image: category.image || null,
          youtube: null,
          source: "Creation locale",
          tags: [...new Set([input.category, input.area].filter(Boolean))],
          ingredients: ingredientEntries,
          ingredientNames: ingredientEntries.map((entry) => entry.name),
          author: author._id,
          authorName: author.fullName || author.username || null,
          comments: [],
          commentsCount: 0,
          importedFrom: "Manual"
        });

        const serializedRecipe = serializeRecipe(createdRecipe.toObject());
        pubsub.publish(RECETTE_AJOUTEE, { nouvelleRecette: serializedRecipe });
        return serializedRecipe;
      });
    }
  },
  Subscription: {
    nouvelleRecette: {
      subscribe: (_, __, context) => {
        requireAuth(context.user);
        return pubsub.asyncIterator([RECETTE_AJOUTEE]);
      }
    }
  },
  Category: {
    recipes: async (category, _, context) =>
      context.loaders.recipesByCategoryId.load(category.id)
  },
  RecipeAuthor: {
    recipes: async (author, _, context) =>
      context.loaders.recipesByAuthorId.load(author.id),
    comments: async (author, _, context) =>
      context.loaders.commentsByAuthorId.load(author.id)
  },
  RecipeComment: {
    author: async (comment, _, context) => {
      if (comment.author) {
        return comment.author;
      }

      if (!comment._authorId) {
        return null;
      }

      return context.loaders.authorById.load(comment._authorId);
    }
  },
  RecipeIngredient: {
    ingredient: async (entry, _, context) => {
      if (entry.ingredient) {
        return entry.ingredient;
      }

      if (!entry._ingredientId) {
        return null;
      }

      return context.loaders.ingredientById.load(entry._ingredientId);
    }
  },
  Recipe: {
    categoryInfo: async (recipe, _, context) => {
      if (recipe.categoryInfo) {
        return recipe.categoryInfo;
      }

      if (!recipe._categoryId) {
        return null;
      }

      return context.loaders.categoryById.load(recipe._categoryId);
    },
    author: async (recipe, _, context) => {
      if (recipe.author) {
        return recipe.author;
      }

      if (!recipe._authorId) {
        return null;
      }

      return context.loaders.authorById.load(recipe._authorId);
    },
    comments: async (recipe, _, context) => {
      if (Array.isArray(recipe.comments) && recipe.comments.length > 0) {
        return recipe.comments;
      }

      if (!Array.isArray(recipe._commentIds) || recipe._commentIds.length === 0) {
        return [];
      }

      const comments = await context.loaders.commentById.loadMany(recipe._commentIds);
      return comments.filter((comment) => !(comment instanceof Error));
    }
  }
};

async function startGraphQLServer() {
  await connectDatabase();

  const app = express();
  app.use(cors());

  const schema = makeExecutableSchema({ typeDefs, resolvers });
  const httpServer = http.createServer(app);

  let subscriptionServer;

  const server = new ApolloServer({
    schema,
    context: async ({ req }) => {
      const authorizationHeader = req.headers.authorization || req.headers.Authorization;
      const user = await parseAuthorizationHeader(authorizationHeader);
      return {
        user,
        loaders: createLoaders()
      };
    },
    plugins: [
      {
        async serverWillStart() {
          return {
            async drainServer() {
              if (subscriptionServer) {
                subscriptionServer.close();
              }
            }
          };
        }
      }
    ]
  });

  subscriptionServer = SubscriptionServer.create(
    {
      schema,
      execute,
      subscribe,
      onConnect: async (connectionParams) => {
        const authorizationHeader =
          connectionParams.Authorization ||
          connectionParams.authorization ||
          connectionParams.authToken;

        return {
          user: await parseAuthorizationHeader(authorizationHeader),
          loaders: createLoaders()
        };
      }
    },
    { server: httpServer, path: "/graphql" }
  );

  await server.start();
  server.applyMiddleware({ app, path: "/graphql" });

  app.get("/health", (_, res) => {
    res.json({
      status: "ok",
      service: "graphql-api",
      issuer,
      datasource: "MongoDB",
      mongo: {
        url: mongoURL,
        readyState: mongoose.connection.readyState
      }
    });
  });

  return new Promise((resolve) => {
    const listener = httpServer.listen(GRAPHQL_PORT, () => {
      console.log(`Serveur GraphQL pret sur http://localhost:${GRAPHQL_PORT}/graphql`);
      console.log("Schema relationnel actif: Recipe -> Ingredient / Category / Author / Comment");
      console.log(`Authentification delegatee a Keycloak: ${issuer}`);
      console.log(`Source de donnees: MongoDB (${mongoURL})`);
      resolve(listener);
    });
  });
}

if (require.main === module) {
  startGraphQLServer().catch((error) => {
    console.error("Erreur au demarrage du serveur GraphQL :", error);
    process.exit(1);
  });
}

module.exports = {
  GRAPHQL_PORT,
  startGraphQLServer
};
