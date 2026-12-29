// models/Gallery.js
// Gallery images uploaded by admin.

const mongoose = require("mongoose")

const gallerySchema = new mongoose.Schema(
  {
    title: { type: String, default: "" },
    image: { type: String, required: true }, // uploaded image path
  },
  { timestamps: true }
)

module.exports = mongoose.models.Gallery || mongoose.model("Gallery", gallerySchema)
