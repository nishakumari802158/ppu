# JD Women's College Portal

A full-stack college portal built with **Express**, **EJS**, and **MongoDB (Mongoose)**. It provides a public/student-facing site with forced login, a student dashboard, and a full admin panel for managing content.

## Features

- **Authentication** — Session-based auth (express-session + connect-mongo) with bcrypt password hashing. Separate student and admin roles.
- **Forced login** — The homepage presents a login/registration modal; the student portal is gated behind authentication.
- **Student dashboard** — View and edit profile, see notices, syllabus, events, and Telegram group access.
- **Admin panel** — Manage students, notices, syllabus, events, gallery, Telegram requests, and contact messages, with live dashboard stats.
- **File uploads** — Handled via Multer (memory storage → base64) so images work in serverless environments.
- **Security** — Helmet, rate limiting, input validation/sanitization, and role-based route protection.

## Getting Started

1. Install dependencies:
   ```bash
   pnpm install
   ```

2. Set environment variables (see `.env.example`):
   - `MONGODB_URI` — A **MongoDB Atlas** connection string (`mongodb+srv://...`). A local `127.0.0.1` URI will not work in the cloud. If the configured URI is unreachable, the app automatically falls back to an in-memory MongoDB for local previews (data resets on restart).
   - `SESSION_SECRET` — A long random string.
   - Optional: `ADMIN_EMAIL`, `ADMIN_PASSWORD` to override the seeded admin.

3. Run:
   ```bash
   pnpm start      # production
   pnpm dev        # with nodemon
   ```

4. Open http://localhost:3000

## Default Admin

On first boot an admin is seeded:
- Email: `admin@jdwomenscollege.edu`
- Password: `Admin@12345`

Change these via `ADMIN_EMAIL` / `ADMIN_PASSWORD` and update the password after first login.

## Project Structure

```
app.js                 # Express entry point
config/db.js           # Mongo connection (+ in-memory fallback)
models/                # Mongoose schemas
controllers/           # Route handlers
routes/                # Express routers
middleware/            # Auth + validation
utils/                 # Uploads, admin seed, helpers
views/                 # EJS templates (layouts, partials, pages, admin, dashboard)
public/                # CSS + client JS
```

## Deployment

Deployable to Vercel — `app.js` exports the Express app and only calls `listen()` when run directly. Set `MONGODB_URI` and `SESSION_SECRET` in the project environment.
