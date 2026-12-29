// routes/siteRoutes.js
// Public site pages. Home is open (shows login popup); everything else requires a student session.

const express = require("express")
const router = express.Router()

const site = require("../controllers/siteController")
const { requireStudent } = require("../middleware/auth")
const { sanitizeBody } = require("../middleware/validate")

// Home (login popup handled inside the view when not authenticated).
router.get("/", site.home)

// Notices
router.get("/notices", requireStudent, site.notices)
router.get("/notices/:id/download", requireStudent, site.downloadNotice)

// Syllabus
router.get("/syllabus", requireStudent, site.syllabus)
router.get("/syllabus/:id/download", requireStudent, site.downloadSyllabus)

// Events
router.get("/events", requireStudent, site.events)

// Gallery
router.get("/gallery", requireStudent, site.gallery)

// Telegram
router.get("/telegram", requireStudent, site.telegramPage)
router.post("/telegram", requireStudent, sanitizeBody, site.submitTelegram)

// Contact
router.get("/contact", requireStudent, site.contactPage)
router.post("/contact", requireStudent, sanitizeBody, site.submitContact)

module.exports = router
