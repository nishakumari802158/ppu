// models/ContactMessage.js
// Messages submitted through the public contact form.

const mongoose = require("mongoose")

const contactMessageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
)

module.exports =
  mongoose.models.ContactMessage || mongoose.model("ContactMessage", contactMessageSchema)
