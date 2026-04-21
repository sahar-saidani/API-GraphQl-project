const mongoose = require("mongoose");

const RecipeAuthorSchema = new mongoose.Schema(
  {
    externalId: { type: String, required: true, unique: true, index: true },
    username: { type: String, default: null, trim: true, index: true },
    fullName: { type: String, default: null, trim: true, index: true },
    email: { type: String, default: null, trim: true },
    website: { type: String, default: null, trim: true },
    companyName: { type: String, default: null, trim: true },
    avatar: { type: String, default: null }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.models.RecipeAuthor || mongoose.model("RecipeAuthor", RecipeAuthorSchema);

