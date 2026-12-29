// routes/adminRoutes.js
// Admin panel routes. All protected by requireAdmin.

const express = require("express")
const router = express.Router()

const admin = require("../controllers/adminController")
const { requireAdmin } = require("../middleware/auth")
const { sanitizeBody } = require("../middleware/validate")
const { upload } = require("../utils/upload")

// Every admin route below requires an admin session.
router.use(requireAdmin)

// Dashboard
router.get("/", admin.dashboard)

// Students
router.get("/students", admin.students)
router.get("/students/export", admin.exportStudents)
router.get("/students/:id", admin.viewStudent)
router.post("/students/:id/block", admin.toggleBlockStudent)
router.post("/students/:id/delete", admin.deleteStudent)

// Notices
router.get("/notices", admin.notices)
router.post("/notices", upload.fields([{ name: "pdf", maxCount: 1 }, { name: "image", maxCount: 1 }]), sanitizeBody, admin.createNotice)
router.post("/notices/:id", upload.fields([{ name: "pdf", maxCount: 1 }, { name: "image", maxCount: 1 }]), sanitizeBody, admin.updateNotice)
router.post("/notices/:id/pin", admin.togglePinNotice)
router.post("/notices/:id/delete", admin.deleteNotice)

// Syllabus
router.get("/syllabus", admin.syllabus)
router.post("/syllabus", upload.single("file"), sanitizeBody, admin.createSyllabus)
router.post("/syllabus/:id/delete", admin.deleteSyllabus)

// Telegram
router.get("/telegram", admin.telegram)
router.post("/telegram/:id/status", sanitizeBody, admin.updateTelegramStatus)
router.post("/telegram/:id/delete", admin.deleteTelegram)

// Events
router.get("/events", admin.events)
router.post("/events", upload.single("image"), sanitizeBody, admin.createEvent)
router.post("/events/:id", upload.single("image"), sanitizeBody, admin.updateEvent)
router.post("/events/:id/delete", admin.deleteEvent)

// Gallery
router.get("/gallery", admin.gallery)
router.post("/gallery", upload.single("image"), sanitizeBody, admin.createGallery)
router.post("/gallery/:id/delete", admin.deleteGallery)

// Messages
router.get("/messages", admin.messages)
router.post("/messages/:id/delete", admin.deleteMessage)

// Profile
router.get("/profile", admin.profile)

module.exports = router
