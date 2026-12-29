// routes/authRoutes.js
// Student registration / login / logout + admin login / logout.

const express = require("express")
const router = express.Router()
const rateLimit = require("express-rate-limit")

const authController = require("../controllers/authController")
const { upload } = require("../utils/upload")
const { sanitizeBody, validateRegistration } = require("../middleware/validate")
const { redirectIfAdmin } = require("../middleware/auth")

// Limit auth attempts to slow brute force.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many attempts. Please try again later." },
})

// Student
router.post("/register", authLimiter, upload.single("photo"), sanitizeBody, validateRegistration, authController.register)
router.post("/login", authLimiter, sanitizeBody, authController.login)
router.get("/logout", authController.logout)

// Admin
router.get("/admin/login", redirectIfAdmin, authController.adminLoginPage)
router.post("/admin/login", authLimiter, sanitizeBody, authController.adminLogin)
router.get("/admin/logout", authController.adminLogout)

module.exports = router
