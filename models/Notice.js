// models/Notice.js
// College notices. Supports categories, pinning, and PDF/image attachments.

const mongoose = require("mongoose")

const noticeSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: {
      type: String,
      enum: ["General", "Exam", "Admission", "Result", "Event", "Fee", "Scholarship"],
      default: "General",
    },
    pinned: { type: Boolean, default: false },
    pdf: { type: String, default: "" }, // uploaded PDF path
    image: { type: String, default: "" }, // uploaded image path
    downloads: { type: Number, default: 0 },
  },
  { timestamps: true }
)

module.exports = mongoose.models.Notice || mongoose.model("Notice", noticeSchema)
