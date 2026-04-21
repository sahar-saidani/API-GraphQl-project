const mongoose = require("mongoose");

const CategorySchema = new mongoose.Schema(
  {
    externalId: { type: String, index: true, sparse: true },
    name: { type: String, required: true, trim: true, unique: true, index: true },
    description: { type: String, default: null },
    image: { type: String, default: null }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.models.Category || mongoose.model("Category", CategorySchema);

