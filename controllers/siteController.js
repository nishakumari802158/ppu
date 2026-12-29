// controllers/siteController.js
// Public-facing pages (all require student login except the entry popup on home).

const Notice = require("../models/Notice")
const Syllabus = require("../models/Syllabus")
const Event = require("../models/Event")
const Gallery = require("../models/Gallery")
const TelegramRequest = require("../models/TelegramRequest")
const ContactMessage = require("../models/ContactMessage")
const Student = require("../models/Student")
const { formatDate, timeAgo } = require("../utils/helpers")

// GET / - Home. If not logged in, the login popup is shown over a blurred page.
exports.home = async (req, res) => {
  try {
    const loggedIn = Boolean(req.session.student)
    const [pinned, latest, events] = await Promise.all([
      Notice.find({ pinned: true }).sort({ createdAt: -1 }).limit(3).lean(),
      Notice.find().sort({ createdAt: -1 }).limit(5).lean(),
      Event.find({ date: { $gte: new Date() } }).sort({ date: 1 }).limit(3).lean(),
    ])

    res.render("home", {
      title: "Home",
      loggedIn,
      showLogin: !loggedIn || req.query.login === "1",
      pinnedNotices: pinned,
      latestNotices: latest,
      upcomingEvents: events,
      formatDate,
      timeAgo,
    })
  } catch (err) {
    console.log("[v0] home error:", err.message)
    res.render("home", {
      title: "Home",
      loggedIn: false,
      showLogin: true,
      pinnedNotices: [],
      latestNotices: [],
      upcomingEvents: [],
      formatDate,
      timeAgo,
    })
  }
}

// GET /notices - list with search + category filter + pagination.
exports.notices = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1)
    const perPage = 6
    const q = (req.query.q || "").trim()
    const category = req.query.category || ""

    const filter = {}
    if (q) filter.title = { $regex: q, $options: "i" }
    if (category) filter.category = category

    const [notices, total] = await Promise.all([
      Notice.find(filter)
        .sort({ pinned: -1, createdAt: -1 })
        .skip((page - 1) * perPage)
        .limit(perPage)
        .lean(),
      Notice.countDocuments(filter),
    ])

    res.render("notices", {
      title: "Notices",
      notices,
      q,
      category,
      page,
      totalPages: Math.ceil(total / perPage) || 1,
      categories: ["General", "Exam", "Admission", "Result", "Event", "Fee", "Scholarship"],
      formatDate,
      timeAgo,
    })
  } catch (err) {
    console.log("[v0] notices error:", err.message)
    res.redirect("/")
  }
}

// GET /notices/:id/download - increment counter + record student history, then serve file.
exports.downloadNotice = async (req, res) => {
  try {
    const notice = await Notice.findById(req.params.id)
    if (!notice || !notice.pdf) return res.redirect("/notices")

    notice.downloads += 1
    await notice.save()

    if (req.session.student) {
      await Student.findByIdAndUpdate(req.session.student.id, {
        $push: { downloadHistory: { title: notice.title, type: "notice" } },
      })
    }

    // pdf is a base64 data URL -> stream as a download.
    return sendDataUrl(res, notice.pdf, `${slug(notice.title)}.pdf`)
  } catch (err) {
    console.log("[v0] downloadNotice error:", err.message)
    res.redirect("/notices")
  }
}

// GET /syllabus - grouped by semester.
exports.syllabus = async (req, res) => {
  try {
    const list = await Syllabus.find().sort({ course: 1, semester: 1 }).lean()
    res.render("syllabus", { title: "Syllabus", syllabus: list, formatDate })
  } catch (err) {
    console.log("[v0] syllabus error:", err.message)
    res.redirect("/")
  }
}

// GET /syllabus/:id/download
exports.downloadSyllabus = async (req, res) => {
  try {
    const doc = await Syllabus.findById(req.params.id)
    if (!doc || !doc.file) return res.redirect("/syllabus")
    doc.downloads += 1
    await doc.save()
    if (req.session.student) {
      await Student.findByIdAndUpdate(req.session.student.id, {
        $push: { downloadHistory: { title: doc.title, type: "syllabus" } },
      })
    }
    return sendDataUrl(res, doc.file, `${slug(doc.title)}.pdf`)
  } catch (err) {
    console.log("[v0] downloadSyllabus error:", err.message)
    res.redirect("/syllabus")
  }
}

// GET /events - upcoming and past.
exports.events = async (req, res) => {
  try {
    const now = new Date()
    const [upcoming, past] = await Promise.all([
      Event.find({ date: { $gte: now } }).sort({ date: 1 }).lean(),
      Event.find({ date: { $lt: now } }).sort({ date: -1 }).lean(),
    ])
    res.render("events", { title: "Events", upcoming, past, formatDate })
  } catch (err) {
    console.log("[v0] events error:", err.message)
    res.redirect("/")
  }
}

// GET /gallery
exports.gallery = async (req, res) => {
  try {
    const images = await Gallery.find().sort({ createdAt: -1 }).lean()
    res.render("gallery", { title: "Gallery", images, formatDate })
  } catch (err) {
    console.log("[v0] gallery error:", err.message)
    res.redirect("/")
  }
}

// GET /telegram - form + student's own requests.
exports.telegramPage = async (req, res) => {
  try {
    const myRequests = await TelegramRequest.find({ student: req.session.student.id })
      .sort({ createdAt: -1 })
      .lean()
    res.render("telegram", { title: "Telegram", myRequests, formatDate })
  } catch (err) {
    console.log("[v0] telegramPage error:", err.message)
    res.redirect("/")
  }
}

// POST /telegram (AJAX)
exports.submitTelegram = async (req, res) => {
  try {
    const b = req.body
    await TelegramRequest.create({
      student: req.session.student.id,
      name: b.name,
      rollNumber: b.rollNumber,
      semester: b.semester,
      course: b.course,
      telegramUsername: b.telegramUsername,
      mobile: b.mobile,
      reason: b.reason,
    })
    return res.json({ success: true, message: "Request submitted! Admin will review it soon." })
  } catch (err) {
    console.log("[v0] submitTelegram error:", err.message)
    return res.status(500).json({ success: false, message: "Could not submit request." })
  }
}

// GET /contact
exports.contactPage = (req, res) => {
  res.render("contact", { title: "Contact" })
}

// POST /contact (AJAX)
exports.submitContact = async (req, res) => {
  try {
    const b = req.body
    if (!b.name || !b.email || !b.subject || !b.message) {
      return res.status(400).json({ success: false, message: "All fields are required." })
    }
    await ContactMessage.create({
      name: b.name,
      email: b.email,
      subject: b.subject,
      message: b.message,
    })
    return res.json({ success: true, message: "Message sent! We'll get back to you soon." })
  } catch (err) {
    console.log("[v0] submitContact error:", err.message)
    return res.status(500).json({ success: false, message: "Could not send message." })
  }
}

// --- helpers ---

// Convert a data URL back to a buffer and send as a download.
function sendDataUrl(res, dataUrl, filename) {
  const match = /^data:(.+);base64,(.*)$/.exec(dataUrl)
  if (!match) return res.status(404).send("File not found")
  const mime = match[1]
  const buffer = Buffer.from(match[2], "base64")
  res.setHeader("Content-Type", mime)
  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`)
  return res.send(buffer)
}

function slug(str) {
  return String(str || "file")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50)
}
