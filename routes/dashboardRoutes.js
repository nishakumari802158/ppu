// routes/dashboardRoutes.js
// Student dashboard routes (all protected).

const express = require("express")
const router = express.Router()

const dash = require("../controllers/dashboardController")
const { requireStudent } = require("../middleware/auth")
const { sanitizeBody } = require("../middleware/validate")
const { upload } = require("../utils/upload")

router.use(requireStudent)

router.get("/", dash.dashboard)
router.get("/profile", dash.profilePage)
router.post("/profile", upload.single("photo"), sanitizeBody, dash.updateProfile)
router.post("/notifications/read", dash.markNotificationsRead)

module.exports = router
