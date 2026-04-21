const axios = require("axios");
const Recette = require("./models/Recette");
const Ingredient = require("./models/Ingredient");
const Category = require("./models/Category");
const RecipeAuthor = require("./models/RecipeAuthor");
const RecipeComment = require("./models/RecipeComment");
require("./db");

const MEALDB_BASE_URL = process.env.MEALDB_BASE_URL || "https://www.themealdb.com/api/json/v1/1";
const COMMUNITY_BASE_URL =
  process.env.COMMUNITY_BASE_URL || "https://jsonplaceholder.typicode.com";

const mealApi = axios.create({
  baseURL: MEALDB_BASE_URL,
  timeout: 15000
});

const communityApi = axios.create({
  baseURL: COMMUNITY_BASE_URL,
  timeout: 15000
});

function toSlug(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-");
}

function splitInstructions(rawInstructions) {
  return String(rawInstructions || "")
    .split(/\r?\n+/)
    .map((step) => step.replace(/^\d+\W*/, "").trim())
    .filter(Boolean);
}

function ingredientImage(name) {
  return `https://www.themealdb.com/images/ingredients/${String(name).replace(/\s+/g, "_")}-small.png`;
}

function deriveLikes(seed, text) {
  return ((seed * 17) + String(text || "").length) % 24 + 1;
}

function normalizeAuthor(user) {
  return {
    externalId: String(user.id),
    username: user.username,
    fullName: user.name,
    email: user.email,
    website: user.website,
    companyName: user.company?.name || null,
    avatar: `https://i.pravatar.cc/150?img=${(Number(user.id) % 70) + 1}`
  };
}

function buildRecipeComments(recipeIndex, comments, authorDocs) {
  const groupKey = (recipeIndex % 100) + 1;
  const scoped = comments.filter((comment) => Number(comment.postId) === groupKey).slice(0, 4);

  return scoped.map((comment, index) => ({
    externalId: `${recipeIndex}-${comment.id}`,
    body: comment.body,
    email: comment.email,
    likes: deriveLikes(comment.id, comment.body),
    author: authorDocs[(comment.id + recipeIndex + index) % authorDocs.length]?._id || null
  }));
}

async function fetchMealCatalog() {
  const letters = "abcdefghijklmnopqrstuvwxyz".split("");
  const responses = await Promise.all(
    letters.map((letter) => mealApi.get(`/search.php?f=${letter}`))
  );

  const meals = responses.flatMap((entry) => entry.data.meals || []);
  const uniqueMeals = [];
  const seen = new Set();

  for (const meal of meals) {
    if (!seen.has(meal.idMeal)) {
      seen.add(meal.idMeal);
      uniqueMeals.push(meal);
    }
  }

  return uniqueMeals;
}

async function fetchCategories() {
  const response = await mealApi.get("/categories.php");
  return response.data.categories || [];
}

async function fetchIngredients() {
  const response = await mealApi.get("/list.php?i=list");
  return response.data.meals || [];
}

async function fetchAuthors() {
  const response = await communityApi.get("/users");
  return (response.data || []).map(normalizeAuthor);
}

async function fetchComments() {
  const response = await communityApi.get("/comments");
  return response.data || [];
}

async function fetchOrCreateCategories(rawCategories) {
  await Category.deleteMany({});

  const docs = await Category.insertMany(
    rawCategories.map((category) => ({
      externalId: toSlug(category.idCategory || category.strCategory),
      name: category.strCategory,
      description: category.strCategoryDescription || null,
      image: category.strCategoryThumb || null
    }))
  );

  return new Map(docs.map((doc) => [doc.name.toLowerCase(), doc]));
}

async function fetchOrCreateIngredients(rawIngredients) {
  await Ingredient.deleteMany({});

  const docs = await Ingredient.insertMany(
    rawIngredients.map((ingredient) => ({
      externalId: toSlug(ingredient.strIngredient),
      name: ingredient.strIngredient,
      description: ingredient.strDescription || null,
      type: ingredient.strType || null,
      image: ingredientImage(ingredient.strIngredient)
    }))
  );

  return new Map(docs.map((doc) => [doc.name.toLowerCase(), doc]));
}

async function fetchOrCreateAuthors(authors) {
  await RecipeAuthor.deleteMany({});
  return RecipeAuthor.insertMany(authors);
}

async function fetchAndSaveRecettes() {
  try {
    const [meals, rawCategories, rawIngredients, rawAuthors, comments] = await Promise.all([
      fetchMealCatalog(),
      fetchCategories(),
      fetchIngredients(),
      fetchAuthors(),
      fetchComments()
    ]);

    await Recette.deleteMany({});
    await RecipeComment.deleteMany({});

    const categoryMap = await fetchOrCreateCategories(rawCategories);
    const ingredientMap = await fetchOrCreateIngredients(rawIngredients);
    const authorDocs = await fetchOrCreateAuthors(rawAuthors);

    const recetteDocuments = [];

    for (const [index, meal] of meals.entries()) {
      const ingredientEntries = [];

      for (let i = 1; i <= 20; i += 1) {
        const ingredientName = meal[`strIngredient${i}`]?.trim();
        const measure = meal[`strMeasure${i}`]?.trim() || null;

        if (!ingredientName) {
          continue;
        }

        let ingredientDoc = ingredientMap.get(ingredientName.toLowerCase());
        if (!ingredientDoc) {
          ingredientDoc = await Ingredient.create({
            externalId: toSlug(ingredientName),
            name: ingredientName,
            description: null,
            type: null,
            image: ingredientImage(ingredientName)
          });
          ingredientMap.set(ingredientName.toLowerCase(), ingredientDoc);
        }

        ingredientEntries.push({
          ingredient: ingredientDoc._id,
          name: ingredientName,
          measure
        });
      }

      const commentPayloads = buildRecipeComments(index, comments, authorDocs);
      const commentDocs = commentPayloads.length > 0 ? await RecipeComment.insertMany(commentPayloads) : [];
      const categoryDoc = categoryMap.get(String(meal.strCategory || "").toLowerCase()) || null;
      const authorDoc = authorDocs[index % authorDocs.length] || null;
      const tags = [meal.strCategory, meal.strArea]
        .filter(Boolean)
        .concat(
          String(meal.strTags || "")
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean)
        );

      recetteDocuments.push({
        externalId: String(meal.idMeal),
        name: meal.strMeal,
        category: categoryDoc?._id || null,
        categoryName: categoryDoc?.name || meal.strCategory || null,
        area: meal.strArea || null,
        instructions: splitInstructions(meal.strInstructions),
        image: meal.strMealThumb || null,
        youtube: meal.strYoutube || null,
        source: meal.strSource || null,
        tags: [...new Set(tags)],
        ingredients: ingredientEntries,
        ingredientNames: ingredientEntries.map((entry) => entry.name),
        author: authorDoc?._id || null,
        authorName: authorDoc?.fullName || authorDoc?.username || null,
        comments: commentDocs.map((comment) => comment._id),
        commentsCount: commentDocs.length,
        importedFrom: "TheMealDB"
      });
    }

    await Recette.insertMany(recetteDocuments, { ordered: false });

    console.log(`${recetteDocuments.length} recettes importees dans MongoDB.`);
    process.exit(0);
  } catch (error) {
    console.error("Erreur pendant l'import :", error);
    process.exit(1);
  }
}

fetchAndSaveRecettes();
