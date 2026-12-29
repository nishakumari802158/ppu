// controllers/dashboardController.js
// Student dashboard: profile, notices, downloads, notifications, profile update.

const Student = require("../models/Student")
const Notice = require("../models/Notice")
const Syllabus = require("../models/Syllabus")
const { fileToDataUrl } = require("../utils/upload")
const { formatDate, timeAgo } = require("../utils/helpers")

// GET /dashboard
exports.dashboard = async (req, res) => {
  try {
    const student = await Student.findById(req.session.student.id).lean()
    if (!student) {
      delete req.session.student
      return res.redirect("/?login=1")
    }

    const [latestNotices, syllabusDocs] = await Promise.all([
      Notice.find().sort({ pinned: -1, createdAt: -1 }).limit(5).lean(),
      Syllabus.find({ course: student.course }).sort({ semester: 1 }).limit(6).lean(),
    ])

    const history = (student.downloadHistory || []).slice(-10).reverse()
    const notifications = (student.notifications || []).slice(-10).reverse()

    res.render("dashboard/index", {
      title: "Dashboard",
      student,
      latestNotices,
      syllabusDocs,
      history,
      notifications,
      formatDate,
      timeAgo,
    })
  } catch (err) {
    console.log("[v0] dashboard error:", err.message)
    res.redirect("/")
  }
}

// GET /dashboard/profile - edit form
exports.profilePage = async (req, res) => {
  try {
    const student = await Student.findById(req.session.student.id).lean()
    res.render("dashboard/profile", { title: "Update Profile", student })
  } catch (err) {
    console.log("[v0] profilePage error:", err.message)
    res.redirect("/dashboard")
  }
}

// POST /dashboard/profile - update editable fields (AJAX, multipart)
exports.updateProfile = async (req, res) => {
  try {
    const b = req.body
    const update = {
      fullName: b.fullName,
      fatherName: b.fatherName,
      motherName: b.motherName,
      course: b.course,
      semester: b.semester,
      session: b.session,
      mobile: b.mobile,
      address: b.address,
    }
    if (req.file) update.photo = fileToDataUrl(req.file)

    const student = await Student.findByIdAndUpdate(req.session.student.id, update, { new: true })

    // Refresh session snapshot.
    req.session.student.fullName = student.fullName
    req.session.student.course = student.course
    req.session.student.semester = student.semester
    req.session.student.photo = student.photo

    return res.json({ success: true, message: "Profile updated successfully." })
  } catch (err) {
    console.log("[v0] updateProfile error:", err.message)
    return res.status(500).json({ success: false, message: "Could not update profile." })
  }
}

// POST /dashboard/notifications/read - mark all as read (AJAX)
exports.markNotificationsRead = async (req, res) => {
  try {
    await Student.updateOne(
      { _id: req.session.student.id },
      { $set: { "notifications.$[].read": true } }
    )
    return res.json({ success: true })
  } catch (err) {
    console.log("[v0] markNotificationsRead error:", err.message)
    return res.status(500).json({ success: false })
  }
}
