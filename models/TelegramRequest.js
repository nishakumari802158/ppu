// models/TelegramRequest.js
// Student requests to join the college Telegram group.

const mongoose = require("mongoose")

const telegramRequestSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "Student" },
    name: { type: String, required: true, trim: true },
    rollNumber: { type: String, required: true, trim: true },
    semester: { type: String, required: true, trim: true },
    course: { type: String, required: true, trim: true },
    telegramUsername: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, trim: true },
    reason: { type: String, required: true },
    status: {
      type: String,
      enum: ["Pending", "Approved", "Rejected"],
      default: "Pending",
    },
  },
  { timestamps: true }
)

module.exports =
  mongoose.models.TelegramRequest || mongoose.model("TelegramRequest", telegramRequestSchema)
