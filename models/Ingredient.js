const mongoose = require("mongoose");

const IngredientSchema = new mongoose.Schema(
  {
    externalId: { type: String, index: true, sparse: true },
    name: { type: String, required: true, trim: true, unique: true, index: true },
    description: { type: String, default: null },
    type: { type: String, default: null, trim: true },
    image: { type: String, default: null }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.models.Ingredient || mongoose.model("Ingredient", IngredientSchema);

