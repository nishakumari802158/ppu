// models/Student.js
// Student account model with hashed password and profile details.

const mongoose = require("mongoose")
const bcrypt = require("bcryptjs")

const studentSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    fatherName: { type: String, required: true, trim: true },
    motherName: { type: String, required: true, trim: true },
    rollNumber: { type: String, required: true, unique: true, trim: true },
    registrationNumber: { type: String, required: true, trim: true },
    course: { type: String, required: true, trim: true },
    semester: { type: String, required: true, trim: true },
    session: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    dob: { type: String, required: true },
    address: { type: String, required: true, trim: true },
    password: { type: String, required: true },
    photo: { type: String, default: "" }, // stored file path or base64 data URL
    isBlocked: { type: Boolean, default: false },
    downloadHistory: [
      {
        title: String,
        type: { type: String }, // notice | syllabus
        date: { type: Date, default: Date.now },
      },
    ],
    notifications: [
      {
        message: String,
        read: { type: Boolean, default: false },
        date: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
)

// Hash password before saving when modified.
studentSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next()
  const salt = await bcrypt.genSalt(10)
  this.password = await bcrypt.hash(this.password, salt)
  next()
})

// Instance method to compare a plain password with the stored hash.
studentSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password)
}

module.exports = mongoose.models.Student || mongoose.model("Student", studentSchema)
