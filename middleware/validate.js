// middleware/validate.js
// Lightweight server-side input validation + sanitization.

const { sanitize } = require("../utils/helpers")

// Sanitize all body fields to strip XSS payloads before controllers run.
function sanitizeBody(req, res, next) {
  if (req.body && typeof req.body === "object") {
    req.body = sanitize(req.body)
  }
  next()
}

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const mobileRegex = /^[0-9]{10}$/

// Validate the student registration payload.
function validateRegistration(req, res, next) {
  const b = req.body
  const errors = []

  const required = [
    "fullName", "fatherName", "motherName", "rollNumber", "registrationNumber",
    "course", "semester", "session", "mobile", "email", "dob", "address",
    "password", "confirmPassword",
  ]
  for (const field of required) {
    if (!b[field] || String(b[field]).trim() === "") {
      errors.push(`${field} is required`)
    }
  }

  if (b.email && !emailRegex.test(b.email)) errors.push("Invalid email address")
  if (b.mobile && !mobileRegex.test(b.mobile)) errors.push("Mobile must be 10 digits")
  if (b.password && b.password.length < 6) errors.push("Password must be at least 6 characters")
  if (b.password && b.confirmPassword && b.password !== b.confirmPassword) {
    errors.push("Passwords do not match")
  }

  if (errors.length) {
    return res.status(400).json({ success: false, message: errors[0], errors })
  }
  next()
}

module.exports = { sanitizeBody, validateRegistration }
