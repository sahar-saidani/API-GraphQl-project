const mongoose = require("mongoose");

const RecipeIngredientSchema = new mongoose.Schema(
  {
    ingredient: { type: mongoose.Schema.Types.ObjectId, ref: "Ingredient", required: true },
    name: { type: String, required: true, trim: true },
    measure: { type: String, default: null, trim: true }
  },
  { _id: false }
);

const RecetteSchema = new mongoose.Schema(
  {
    externalId: { type: String, index: true, sparse: true, unique: true },
    name: { type: String, required: true, trim: true, index: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", default: null, index: true },
    categoryName: { type: String, default: null, trim: true, index: true },
    area: { type: String, default: null, trim: true, index: true },
    instructions: { type: [String], default: [] },
    image: { type: String, default: null },
    youtube: { type: String, default: null },
    source: { type: String, default: null },
    tags: { type: [String], default: [] },
    ingredients: { type: [RecipeIngredientSchema], default: [] },
    ingredientNames: { type: [String], default: [] },
    author: { type: mongoose.Schema.Types.ObjectId, ref: "RecipeAuthor", default: null, index: true },
    authorName: { type: String, default: null, trim: true, index: true },
    comments: [{ type: mongoose.Schema.Types.ObjectId, ref: "RecipeComment" }],
    commentsCount: { type: Number, default: 0, min: 0 },
    importedFrom: { type: String, default: "TheMealDB" }
  },
  {
    timestamps: true
  }
);

RecetteSchema.index({
  name: "text",
  categoryName: "text",
  area: "text",
  ingredientNames: "text",
  authorName: "text"
});

module.exports = mongoose.models.Recette || mongoose.model("Recette", RecetteSchema);
