// models/Event.js
// College events (upcoming / past determined by the date field).

const mongoose = require("mongoose")

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    date: { type: Date, required: true },
    location: { type: String, default: "" },
    image: { type: String, default: "" }, // uploaded image path
  },
  { timestamps: true }
)

module.exports = mongoose.models.Event || mongoose.model("Event", eventSchema)
