// controllers/adminController.js
// Admin panel: dashboard stats + full CRUD for all modules + student management.

const Student = require("../models/Student")
const Notice = require("../models/Notice")
const Syllabus = require("../models/Syllabus")
const TelegramRequest = require("../models/TelegramRequest")
const Event = require("../models/Event")
const Gallery = require("../models/Gallery")
const ContactMessage = require("../models/ContactMessage")
const { fileToDataUrl } = require("../utils/upload")
const { formatDate, timeAgo } = require("../utils/helpers")

// Render helper that always injects the "admin" layout.
function view(res, name, data = {}) {
  res.render(`admin/${name}`, { layout: "layouts/admin", formatDate, timeAgo, ...data })
}

// GET /admin - dashboard with stat cards.
exports.dashboard = async (req, res) => {
  try {
    const [
      totalStudents, totalNotices, telegramRequests, totalEvents,
      totalGallery, totalMessages, noticeDownloads, syllabusDownloads, recentStudents,
    ] = await Promise.all([
      Student.countDocuments(),
      Notice.countDocuments(),
      TelegramRequest.countDocuments({ status: "Pending" }),
      Event.countDocuments(),
      Gallery.countDocuments(),
      ContactMessage.countDocuments(),
      Notice.aggregate([{ $group: { _id: null, total: { $sum: "$downloads" } } }]),
      Syllabus.aggregate([{ $group: { _id: null, total: { $sum: "$downloads" } } }]),
      Student.find().sort({ createdAt: -1 }).limit(5).lean(),
    ])

    const totalDownloads =
      (noticeDownloads[0]?.total || 0) + (syllabusDownloads[0]?.total || 0)

    view(res, "dashboard", {
      title: "Dashboard",
      active: "dashboard",
      stats: {
        totalStudents,
        totalNotices,
        totalDownloads,
        telegramRequests,
        totalEvents,
        totalGallery,
        totalMessages,
      },
      recentStudents,
    })
  } catch (err) {
    console.log("[v0] admin dashboard error:", err.message)
    view(res, "dashboard", { title: "Dashboard", active: "dashboard", stats: {}, recentStudents: [] })
  }
}

/* -------------------- STUDENTS -------------------- */

exports.students = async (req, res) => {
  try {
    const q = (req.query.q || "").trim()
    const filter = q
      ? {
          $or: [
            { fullName: { $regex: q, $options: "i" } },
            { rollNumber: { $regex: q, $options: "i" } },
            { email: { $regex: q, $options: "i" } },
          ],
        }
      : {}
    const students = await Student.find(filter).sort({ createdAt: -1 }).lean()
    view(res, "students", { title: "Students", active: "students", students, q })
  } catch (err) {
    console.log("[v0] admin students error:", err.message)
    view(res, "students", { title: "Students", active: "students", students: [], q: "" })
  }
}

exports.viewStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id).lean()
    if (!student) return res.redirect("/admin/students")
    view(res, "student-view", { title: "Student Profile", active: "students", student })
  } catch (err) {
    console.log("[v0] viewStudent error:", err.message)
    res.redirect("/admin/students")
  }
}

exports.toggleBlockStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id)
    if (student) {
      student.isBlocked = !student.isBlocked
      await student.save()
      req.session.flash = { type: "success", message: `Student ${student.isBlocked ? "blocked" : "unblocked"}.` }
    }
    res.redirect("/admin/students")
  } catch (err) {
    console.log("[v0] toggleBlockStudent error:", err.message)
    res.redirect("/admin/students")
  }
}

exports.deleteStudent = async (req, res) => {
  try {
    await Student.findByIdAndDelete(req.params.id)
    req.session.flash = { type: "success", message: "Student deleted." }
    res.redirect("/admin/students")
  } catch (err) {
    console.log("[v0] deleteStudent error:", err.message)
    res.redirect("/admin/students")
  }
}

// GET /admin/students/export - export as CSV (opens in Excel).
exports.exportStudents = async (req, res) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 }).lean()
    const headers = [
      "Full Name", "Father Name", "Mother Name", "Roll Number", "Registration Number",
      "Course", "Semester", "Session", "Mobile", "Email", "DOB", "Address", "Blocked",
    ]
    const rows = students.map((s) =>
      [
        s.fullName, s.fatherName, s.motherName, s.rollNumber, s.registrationNumber,
        s.course, s.semester, s.session, s.mobile, s.email, s.dob, s.address,
        s.isBlocked ? "Yes" : "No",
      ]
        .map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`)
        .join(",")
    )
    const csv = [headers.join(","), ...rows].join("\n")
    res.setHeader("Content-Type", "text/csv")
    res.setHeader("Content-Disposition", 'attachment; filename="students.csv"')
    res.send(csv)
  } catch (err) {
    console.log("[v0] exportStudents error:", err.message)
    res.redirect("/admin/students")
  }
}

/* -------------------- NOTICES -------------------- */

exports.notices = async (req, res) => {
  try {
    const notices = await Notice.find().sort({ pinned: -1, createdAt: -1 }).lean()
    view(res, "notices", {
      title: "Notices",
      active: "notices",
      notices,
      categories: ["General", "Exam", "Admission", "Result", "Event", "Fee", "Scholarship"],
    })
  } catch (err) {
    console.log("[v0] admin notices error:", err.message)
    view(res, "notices", { title: "Notices", active: "notices", notices: [], categories: [] })
  }
}

exports.createNotice = async (req, res) => {
  try {
    const b = req.body
    const files = req.files || {}
    await Notice.create({
      title: b.title,
      description: b.description,
      category: b.category || "General",
      pinned: b.pinned === "on" || b.pinned === "true",
      pdf: files.pdf ? fileToDataUrl(files.pdf[0]) : "",
      image: files.image ? fileToDataUrl(files.image[0]) : "",
    })
    req.session.flash = { type: "success", message: "Notice added." }
    res.redirect("/admin/notices")
  } catch (err) {
    console.log("[v0] createNotice error:", err.message)
    req.session.flash = { type: "error", message: "Could not add notice." }
    res.redirect("/admin/notices")
  }
}

exports.updateNotice = async (req, res) => {
  try {
    const b = req.body
    const files = req.files || {}
    const update = {
      title: b.title,
      description: b.description,
      category: b.category || "General",
      pinned: b.pinned === "on" || b.pinned === "true",
    }
    if (files.pdf) update.pdf = fileToDataUrl(files.pdf[0])
    if (files.image) update.image = fileToDataUrl(files.image[0])
    await Notice.findByIdAndUpdate(req.params.id, update)
    req.session.flash = { type: "success", message: "Notice updated." }
    res.redirect("/admin/notices")
  } catch (err) {
    console.log("[v0] updateNotice error:", err.message)
    res.redirect("/admin/notices")
  }
}

exports.togglePinNotice = async (req, res) => {
  try {
    const notice = await Notice.findById(req.params.id)
    if (notice) {
      notice.pinned = !notice.pinned
      await notice.save()
    }
    res.redirect("/admin/notices")
  } catch (err) {
    console.log("[v0] togglePinNotice error:", err.message)
    res.redirect("/admin/notices")
  }
}

exports.deleteNotice = async (req, res) => {
  try {
    await Notice.findByIdAndDelete(req.params.id)
    req.session.flash = { type: "success", message: "Notice deleted." }
    res.redirect("/admin/notices")
  } catch (err) {
    console.log("[v0] deleteNotice error:", err.message)
    res.redirect("/admin/notices")
  }
}

/* -------------------- SYLLABUS -------------------- */

exports.syllabus = async (req, res) => {
  try {
    const syllabus = await Syllabus.find().sort({ createdAt: -1 }).lean()
    view(res, "syllabus", { title: "Syllabus", active: "syllabus", syllabus })
  } catch (err) {
    console.log("[v0] admin syllabus error:", err.message)
    view(res, "syllabus", { title: "Syllabus", active: "syllabus", syllabus: [] })
  }
}

exports.createSyllabus = async (req, res) => {
  try {
    const b = req.body
    if (!req.file) {
      req.session.flash = { type: "error", message: "Please upload a PDF file." }
      return res.redirect("/admin/syllabus")
    }
    await Syllabus.create({
      title: b.title,
      course: b.course,
      semester: b.semester,
      file: fileToDataUrl(req.file),
    })
    req.session.flash = { type: "success", message: "Syllabus uploaded." }
    res.redirect("/admin/syllabus")
  } catch (err) {
    console.log("[v0] createSyllabus error:", err.message)
    res.redirect("/admin/syllabus")
  }
}

exports.deleteSyllabus = async (req, res) => {
  try {
    await Syllabus.findByIdAndDelete(req.params.id)
    req.session.flash = { type: "success", message: "Syllabus deleted." }
    res.redirect("/admin/syllabus")
  } catch (err) {
    console.log("[v0] deleteSyllabus error:", err.message)
    res.redirect("/admin/syllabus")
  }
}

/* -------------------- TELEGRAM -------------------- */

exports.telegram = async (req, res) => {
  try {
    const requests = await TelegramRequest.find().sort({ createdAt: -1 }).lean()
    view(res, "telegram", { title: "Telegram Requests", active: "telegram", requests })
  } catch (err) {
    console.log("[v0] admin telegram error:", err.message)
    view(res, "telegram", { title: "Telegram Requests", active: "telegram", requests: [] })
  }
}

exports.updateTelegramStatus = async (req, res) => {
  try {
    const { status } = req.body
    const valid = ["Approved", "Rejected", "Pending"]
    if (valid.includes(status)) {
      await TelegramRequest.findByIdAndUpdate(req.params.id, { status })
      req.session.flash = { type: "success", message: `Request ${status.toLowerCase()}.` }
    }
    res.redirect("/admin/telegram")
  } catch (err) {
    console.log("[v0] updateTelegramStatus error:", err.message)
    res.redirect("/admin/telegram")
  }
}

exports.deleteTelegram = async (req, res) => {
  try {
    await TelegramRequest.findByIdAndDelete(req.params.id)
    req.session.flash = { type: "success", message: "Request deleted." }
    res.redirect("/admin/telegram")
  } catch (err) {
    console.log("[v0] deleteTelegram error:", err.message)
    res.redirect("/admin/telegram")
  }
}

/* -------------------- EVENTS -------------------- */

exports.events = async (req, res) => {
  try {
    const events = await Event.find().sort({ date: -1 }).lean()
    view(res, "events", { title: "Events", active: "events", events })
  } catch (err) {
    console.log("[v0] admin events error:", err.message)
    view(res, "events", { title: "Events", active: "events", events: [] })
  }
}

exports.createEvent = async (req, res) => {
  try {
    const b = req.body
    await Event.create({
      title: b.title,
      description: b.description,
      date: b.date,
      location: b.location,
      image: req.file ? fileToDataUrl(req.file) : "",
    })
    req.session.flash = { type: "success", message: "Event added." }
    res.redirect("/admin/events")
  } catch (err) {
    console.log("[v0] createEvent error:", err.message)
    res.redirect("/admin/events")
  }
}

exports.updateEvent = async (req, res) => {
  try {
    const b = req.body
    const update = {
      title: b.title,
      description: b.description,
      date: b.date,
      location: b.location,
    }
    if (req.file) update.image = fileToDataUrl(req.file)
    await Event.findByIdAndUpdate(req.params.id, update)
    req.session.flash = { type: "success", message: "Event updated." }
    res.redirect("/admin/events")
  } catch (err) {
    console.log("[v0] updateEvent error:", err.message)
    res.redirect("/admin/events")
  }
}

exports.deleteEvent = async (req, res) => {
  try {
    await Event.findByIdAndDelete(req.params.id)
    req.session.flash = { type: "success", message: "Event deleted." }
    res.redirect("/admin/events")
  } catch (err) {
    console.log("[v0] deleteEvent error:", err.message)
    res.redirect("/admin/events")
  }
}

/* -------------------- GALLERY -------------------- */

exports.gallery = async (req, res) => {
  try {
    const images = await Gallery.find().sort({ createdAt: -1 }).lean()
    view(res, "gallery", { title: "Gallery", active: "gallery", images })
  } catch (err) {
    console.log("[v0] admin gallery error:", err.message)
    view(res, "gallery", { title: "Gallery", active: "gallery", images: [] })
  }
}

exports.createGallery = async (req, res) => {
  try {
    if (!req.file) {
      req.session.flash = { type: "error", message: "Please choose an image." }
      return res.redirect("/admin/gallery")
    }
    await Gallery.create({ title: req.body.title || "", image: fileToDataUrl(req.file) })
    req.session.flash = { type: "success", message: "Image uploaded." }
    res.redirect("/admin/gallery")
  } catch (err) {
    console.log("[v0] createGallery error:", err.message)
    res.redirect("/admin/gallery")
  }
}

exports.deleteGallery = async (req, res) => {
  try {
    await Gallery.findByIdAndDelete(req.params.id)
    req.session.flash = { type: "success", message: "Image deleted." }
    res.redirect("/admin/gallery")
  } catch (err) {
    console.log("[v0] deleteGallery error:", err.message)
    res.redirect("/admin/gallery")
  }
}

/* -------------------- MESSAGES -------------------- */

exports.messages = async (req, res) => {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 }).lean()
    // Mark all as read on view.
    await ContactMessage.updateMany({ read: false }, { read: true })
    view(res, "messages", { title: "Messages", active: "messages", messages })
  } catch (err) {
    console.log("[v0] admin messages error:", err.message)
    view(res, "messages", { title: "Messages", active: "messages", messages: [] })
  }
}

exports.deleteMessage = async (req, res) => {
  try {
    await ContactMessage.findByIdAndDelete(req.params.id)
    req.session.flash = { type: "success", message: "Message deleted." }
    res.redirect("/admin/messages")
  } catch (err) {
    console.log("[v0] deleteMessage error:", err.message)
    res.redirect("/admin/messages")
  }
}

/* -------------------- PROFILE -------------------- */

exports.profile = (req, res) => {
  view(res, "profile", { title: "Admin Profile", active: "profile", admin: req.session.admin })
}
