// utils/upload.js
// Multer configuration. We use in-memory storage and convert files to base64 data URLs
// so uploads work on Vercel's read-only serverless filesystem (no local uploads/ needed).

const multer = require("multer")

const storage = multer.memoryStorage()

// Accept common image types and PDFs, limit to 5 MB.
const fileFilter = (req, file, cb) => {
  const allowed = ["image/jpeg", "image/png", "image/jpg", "image/webp", "image/gif", "application/pdf"]
  if (allowed.includes(file.mimetype)) {
    cb(null, true)
  } else {
    cb(new Error("Only image and PDF files are allowed."))
  }
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
})

// Convert a multer memory file to a base64 data URL string.
function fileToDataUrl(file) {
  if (!file) return ""
  return `data:${file.mimetype};base64,${file.buffer.toString("base64")}`
}

module.exports = { upload, fileToDataUrl }
