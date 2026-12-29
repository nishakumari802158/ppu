// utils/helpers.js
// Shared view helpers and input sanitization.

const xss = require("xss")

// Recursively sanitize a value / object of strings to prevent stored XSS.
function sanitize(input) {
  if (typeof input === "string") return xss(input.trim())
  if (Array.isArray(input)) return input.map(sanitize)
  if (input && typeof input === "object") {
    const out = {}
    for (const key of Object.keys(input)) out[key] = sanitize(input[key])
    return out
  }
  return input
}

// Format a date for display.
function formatDate(date) {
  if (!date) return ""
  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
}

// Simple "time ago" for notices / activity.
function timeAgo(date) {
  if (!date) return ""
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000)
  const intervals = [
    { label: "year", secs: 31536000 },
    { label: "month", secs: 2592000 },
    { label: "day", secs: 86400 },
    { label: "hour", secs: 3600 },
    { label: "minute", secs: 60 },
  ]
  for (const i of intervals) {
    const count = Math.floor(seconds / i.secs)
    if (count >= 1) return `${count} ${i.label}${count > 1 ? "s" : ""} ago`
  }
  return "just now"
}

module.exports = { sanitize, formatDate, timeAgo }
