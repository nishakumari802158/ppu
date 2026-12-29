// models/Syllabus.js
// Semester-wise syllabus documents uploaded by admin.

const mongoose = require("mongoose")

const syllabusSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    course: { type: String, required: true, trim: true },
    semester: { type: String, required: true, trim: true },
    file: { type: String, required: true }, // uploaded PDF path
    downloads: { type: Number, default: 0 },
  },
  { timestamps: true }
)

module.exports = mongoose.models.Syllabus || mongoose.model("Syllabus", syllabusSchema)
