// config/db.js
// MongoDB connection using Mongoose.
// Prefers the configured MONGODB_URI (e.g. MongoDB Atlas). If that URI is not
// reachable in a non-production environment (for example the default localhost
// value inside a cloud preview), it transparently falls back to an ephemeral
// in-memory MongoDB so the app still runs. Set a real mongodb+srv:// Atlas URI
// to persist data.
//
// The connection is cached across (serverless) invocations to avoid
// re-connecting on every request.

const mongoose = require("mongoose")

// Global cache so hot-reloads / serverless invocations reuse a single connection.
let cached = global.__mongoose
if (!cached) {
  cached = global.__mongoose = { conn: null, promise: null }
}

// Detect connection strings that will not be reachable in a hosted environment.
function isLocalUri(uri) {
  return /\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0)(:|\/)/.test(uri || "")
}

async function startInMemory() {
  const { MongoMemoryServer } = require("mongodb-memory-server")
  const mem = await MongoMemoryServer.create()
  const uri = mem.getUri()
  console.log("[v0] Started in-memory MongoDB for preview (data is not persisted).")
  console.log("[v0] Set a real mongodb+srv:// Atlas URI in MONGODB_URI to persist data.")
  return uri
}

async function createConnection() {
  mongoose.set("strictQuery", true)

  const configuredUri = process.env.MONGODB_URI
  const isProd = process.env.NODE_ENV === "production"

  // In production we require a real, reachable URI - never fall back silently.
  if (isProd) {
    if (!configuredUri) {
      throw new Error("MONGODB_URI is not defined. Please set it in your environment variables.")
    }
    const m = await mongoose.connect(configuredUri, {
      serverSelectionTimeoutMS: 10000,
      maxPoolSize: 10,
    })
    console.log("[v0] MongoDB connected successfully")
    return m
  }

  // Non-production (preview / local dev):
  // Try the configured URI first, unless it is obviously a local address that
  // will not resolve in this environment.
  if (configuredUri && !isLocalUri(configuredUri)) {
    try {
      const m = await mongoose.connect(configuredUri, {
        serverSelectionTimeoutMS: 8000,
        maxPoolSize: 10,
      })
      console.log("[v0] MongoDB connected successfully")
      return m
    } catch (err) {
      console.log("[v0] Could not reach configured MONGODB_URI:", err.message)
      console.log("[v0] Falling back to in-memory MongoDB.")
    }
  } else if (configuredUri) {
    console.log("[v0] MONGODB_URI points to a local address that is unreachable here.")
    console.log("[v0] Falling back to in-memory MongoDB.")
  } else {
    console.log("[v0] MONGODB_URI not set. Falling back to in-memory MongoDB.")
  }

  const memUri = await startInMemory()
  const m = await mongoose.connect(memUri, { maxPoolSize: 10 })
  console.log("[v0] In-memory MongoDB connected.")
  return m
}

async function connectDB() {
  if (cached.conn) return cached.conn

  if (!cached.promise) {
    cached.promise = createConnection().catch((err) => {
      cached.promise = null
      console.log("[v0] MongoDB connection error:", err.message)
      throw err
    })
  }

  cached.conn = await cached.promise
  return cached.conn
}

module.exports = connectDB
