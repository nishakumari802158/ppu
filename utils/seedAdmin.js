// utils/seedAdmin.js
// Seeds a default admin account if none exists. Credentials come from env with safe defaults.

const Admin = require("../models/Admin")

async function seedAdmin() {
  try {
    const count = await Admin.countDocuments()
    if (count > 0) return

    const email = process.env.ADMIN_EMAIL || "admin@jdwomenscollege.edu"
    const password = process.env.ADMIN_PASSWORD || "Admin@12345"

    await Admin.create({
      name: "College Administrator",
      email,
      password, // hashed by the pre-save hook
      role: "admin",
    })

    console.log("[v0] Default admin created ->", email)
  } catch (err) {
    console.log("[v0] seedAdmin error:", err.message)
  }
}

module.exports = seedAdmin
