// app.js
// JD Women's College Portal - Express application entry point.

// Load environment variables. In local/Vercel dev the values may live in
// `.env.development.local`; fall back to `.env` for classic setups.
const path = require("path")
const dotenv = require("dotenv")
;[".env.development.local", ".env.local", ".env"].forEach((file) => {
  dotenv.config({ path: path.join(__dirname, file), override: false })
})

const express = require("express")
const mongoose = require("mongoose")
const session = require("express-session")
const MongoStore = require("connect-mongo")
const helmet = require("helmet")
const mongoSanitize = require("express-mongo-sanitize")
const rateLimit = require("express-rate-limit")
const expressLayouts = require("express-ejs-layouts")

const connectDB = require("./config/db")
const seedAdmin = require("./utils/seedAdmin")
const { locals } = require("./middleware/auth")

const authRoutes = require("./routes/authRoutes")
const siteRoutes = require("./routes/siteRoutes")
const dashboardRoutes = require("./routes/dashboardRoutes")
const adminRoutes = require("./routes/adminRoutes")

const app = express()

/* ---------- View engine ---------- */
app.set("view engine", "ejs")
app.set("views", path.join(__dirname, "views"))
app.use(expressLayouts)
app.set("layout", "layouts/main") // default layout for public/dashboard pages

/* ---------- Security ---------- */
// Helmet with a CSP that allows inline styles/scripts we ship and Google Fonts.
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        imgSrc: ["'self'", "data:", "blob:"],
        connectSrc: ["'self'"],
      },
    },
    crossOriginEmbedderPolicy: false,
  })
)

// Global rate limiter.
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 600,
    standardHeaders: true,
    legacyHeaders: false,
  })
)

/* ---------- Body parsing ---------- */
app.use(express.urlencoded({ extended: true, limit: "6mb" }))
app.use(express.json({ limit: "6mb" }))

// Prevent MongoDB operator injection ($, .) in request payloads.
app.use(mongoSanitize())

/* ---------- Static assets ---------- */
app.use(express.static(path.join(__dirname, "public")))

/* ---------- Sessions (stored in MongoDB) ---------- */
// Reuse whatever connection connectDB() establishes (Atlas or the in-memory
// fallback) so the session store never targets an unreachable URI.
const clientPromise = connectDB().then(() => mongoose.connection.getClient())
clientPromise.catch((err) => console.log("[v0] Session store client error:", err.message))

app.use(
  session({
    name: "jdwc.sid",
    secret: process.env.SESSION_SECRET || "jdwc-fallback-secret-change-me",
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      clientPromise,
      collectionName: "sessions",
      ttl: 60 * 60 * 24 * 7, // 7 days
    }),
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 1000 * 60 * 60 * 24 * 7,
    },
  })
)

/* ---------- Ensure DB connection per request (serverless-safe) ---------- */
app.use(async (req, res, next) => {
  try {
    await connectDB()
    next()
  } catch (err) {
    console.log("[v0] DB middleware error:", err.message)
    res.status(500).send("Database connection error. Please try again shortly.")
  }
})

/* ---------- Expose auth state + flash to views ---------- */
app.use(locals)

// Make the current path available for active nav highlighting.
app.use((req, res, next) => {
  res.locals.currentPath = req.path
  res.locals.college = {
    name: "JD Women's College",
    location: "Patna, Bihar",
    telegramLink: process.env.TELEGRAM_LINK || "https://t.me/jdwomenscollege",
  }
  next()
})

/* ---------- Routes ---------- */
app.use("/", authRoutes)
app.use("/", siteRoutes)
app.use("/dashboard", dashboardRoutes)
app.use("/admin", adminRoutes)

/* ---------- 404 ---------- */
app.use((req, res) => {
  res.status(404).render("404", { title: "Page Not Found", layout: "layouts/main" })
})

/* ---------- Error handler ---------- */
app.use((err, req, res, next) => {
  console.log("[v0] Unhandled error:", err.message)
  // Multer / upload errors surface as JSON for AJAX forms.
  if (req.xhr || req.headers.accept?.includes("application/json")) {
    return res.status(500).json({ success: false, message: err.message || "Server error." })
  }
  res.status(500).render("404", {
    title: "Error",
    layout: "layouts/main",
    errorMessage: err.message,
  })
})

/* ---------- Startup ---------- */
const PORT = process.env.PORT || 3000

// Seed admin then start listening (only when run directly, not on Vercel import).
async function start() {
  try {
    await connectDB()
    await seedAdmin()
  } catch (err) {
    console.log("[v0] Startup warning:", err.message)
  }
  app.listen(PORT, () => {
    console.log(`[v0] JD Women's College Portal running on http://localhost:${PORT}`)
  })
}

if (require.main === module) {
  start()
}

module.exports = app
