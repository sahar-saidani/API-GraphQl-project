const mongoose = require("mongoose");

const RecipeCommentSchema = new mongoose.Schema(
  {
    externalId: { type: String, required: true, unique: true, index: true },
    body: { type: String, required: true, trim: true },
    email: { type: String, default: null, trim: true },
    likes: { type: Number, default: 0, min: 0 },
    author: { type: mongoose.Schema.Types.ObjectId, ref: "RecipeAuthor", default: null }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.models.RecipeComment || mongoose.model("RecipeComment", RecipeCommentSchema);

