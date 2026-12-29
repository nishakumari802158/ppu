// middleware/auth.js
// Route protection and role-based access control using express-session.

// Require a logged-in student. If not authenticated, mark login popup and render home.
function requireStudent(req, res, next) {
  if (req.session && req.session.student) return next()
  // For API/AJAX requests respond with JSON so client JS can react.
  if (req.xhr || req.headers.accept?.includes("application/json")) {
    return res.status(401).json({ success: false, message: "Please login to continue." })
  }
  return res.redirect("/?login=1")
}

// Require a logged-in admin.
function requireAdmin(req, res, next) {
  if (req.session && req.session.admin) return next()
  if (req.xhr || req.headers.accept?.includes("application/json")) {
    return res.status(401).json({ success: false, message: "Admin login required." })
  }
  return res.redirect("/admin/login")
}

// Redirect already-authenticated admins away from the admin login page.
function redirectIfAdmin(req, res, next) {
  if (req.session && req.session.admin) return res.redirect("/admin")
  return next()
}

// Expose auth state + flash messages to all views.
function locals(req, res, next) {
  res.locals.currentStudent = req.session.student || null
  res.locals.currentAdmin = req.session.admin || null
  res.locals.flash = req.session.flash || null
  delete req.session.flash
  next()
}

module.exports = { requireStudent, requireAdmin, redirectIfAdmin, locals }
