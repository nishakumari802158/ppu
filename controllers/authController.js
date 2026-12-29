// controllers/authController.js
// Student registration, login, logout. Admin login/logout.

const Student = require("../models/Student")
const Admin = require("../models/Admin")
const { fileToDataUrl } = require("../utils/upload")

// Build a lightweight session object (never store the password).
function sessionStudent(s) {
  return {
    id: s._id.toString(),
    fullName: s.fullName,
    email: s.email,
    rollNumber: s.rollNumber,
    course: s.course,
    semester: s.semester,
    photo: s.photo || "",
  }
}

// POST /register  (AJAX, multipart)
exports.register = async (req, res) => {
  try {
    const b = req.body

    // Uniqueness checks.
    const existing = await Student.findOne({
      $or: [{ email: b.email }, { rollNumber: b.rollNumber }],
    })
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "An account with this email or roll number already exists.",
      })
    }

    const student = new Student({
      fullName: b.fullName,
      fatherName: b.fatherName,
      motherName: b.motherName,
      rollNumber: b.rollNumber,
      registrationNumber: b.registrationNumber,
      course: b.course,
      semester: b.semester,
      session: b.session,
      mobile: b.mobile,
      email: b.email,
      dob: b.dob,
      address: b.address,
      password: b.password,
      photo: fileToDataUrl(req.file),
    })

    await student.save()
    return res.json({ success: true, message: "Registration successful! Please login." })
  } catch (err) {
    console.log("[v0] register error:", err.message)
    return res.status(500).json({ success: false, message: "Registration failed. Try again." })
  }
}

// POST /login  (AJAX) - identifier can be email or roll number.
exports.login = async (req, res) => {
  try {
    const { identifier, password } = req.body
    if (!identifier || !password) {
      return res.status(400).json({ success: false, message: "All fields are required." })
    }

    const student = await Student.findOne({
      $or: [{ email: String(identifier).toLowerCase() }, { rollNumber: identifier }],
    })

    if (!student) {
      return res.status(401).json({ success: false, message: "Invalid credentials." })
    }
    if (student.isBlocked) {
      return res.status(403).json({ success: false, message: "Your account has been blocked. Contact admin." })
    }

    const ok = await student.comparePassword(password)
    if (!ok) {
      return res.status(401).json({ success: false, message: "Invalid credentials." })
    }

    req.session.student = sessionStudent(student)
    return res.json({ success: true, message: "Login successful!", redirect: "/dashboard" })
  } catch (err) {
    console.log("[v0] login error:", err.message)
    return res.status(500).json({ success: false, message: "Login failed. Try again." })
  }
}

// GET /logout
exports.logout = (req, res) => {
  delete req.session.student
  return res.redirect("/?login=1")
}

// GET /admin/login
exports.adminLoginPage = (req, res) => {
  res.render("admin/login", { title: "Admin Login", layout: false })
}

// POST /admin/login
exports.adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body
    const admin = await Admin.findOne({ email: String(email || "").toLowerCase() })
    if (!admin) {
      req.session.flash = { type: "error", message: "Invalid admin credentials." }
      return res.redirect("/admin/login")
    }
    const ok = await admin.comparePassword(password)
    if (!ok) {
      req.session.flash = { type: "error", message: "Invalid admin credentials." }
      return res.redirect("/admin/login")
    }
    req.session.admin = { id: admin._id.toString(), name: admin.name, email: admin.email }
    return res.redirect("/admin")
  } catch (err) {
    console.log("[v0] adminLogin error:", err.message)
    req.session.flash = { type: "error", message: "Login failed. Try again." }
    return res.redirect("/admin/login")
  }
}

// GET /admin/logout
exports.adminLogout = (req, res) => {
  delete req.session.admin
  return res.redirect("/admin/login")
}
