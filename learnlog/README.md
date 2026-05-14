# LearnLog — Full-Stack Learning Tracker

A production-ready learning tracker with React frontend, Express backend, and Neon PostgreSQL.

---

## Project Structure

```
learnlog/
├── backend/
│   ├── src/
│   │   ├── db/
│   │   │   ├── pool.js        # Neon PostgreSQL connection
│   │   │   ├── schema.sql     # All table definitions
│   │   │   └── init.js        # Auto-runs schema on startup
│   │   ├── middleware/
│   │   │   └── auth.js        # JWT verification middleware
│   │   ├── routes/
│   │   │   ├── auth.js        # /api/auth/*
│   │   │   ├── subjects.js    # /api/subjects/*
│   │   │   ├── subtopics.js   # /api/subtopics/*
│   │   │   └── entries.js     # /api/entries/*
│   │   └── server.js          # Express app entry point
│   ├── .env                   # Local secrets (do not commit)
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── api/
    │   │   ├── client.js      # Axios instance with auth interceptors
    │   │   └── index.js       # All API service functions
    │   ├── components/
    │   │   ├── Layout.jsx     # Sidebar + theme toggle
    │   │   ├── UI.jsx         # PageLoader, PageError, EmptyState
    │   │   ├── EntryFormModal.jsx
    │   │   ├── SubtopicFormModal.jsx
    │   │   └── SubjectFormModal.jsx
    │   ├── hooks/
    │   │   └── useAsync.js
    │   ├── pages/
    │   │   ├── LoginPage.jsx
    │   │   ├── SignupPage.jsx
    │   │   ├── Dashboard.jsx
    │   │   ├── SubjectPage.jsx
    │   │   ├── SubtopicPage.jsx
    │   │   ├── EntryDetail.jsx
    │   │   ├── RevisionPage.jsx
    │   │   └── Settings.jsx
    │   ├── store/
    │   │   └── index.js       # Auth + Theme Zustand stores
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── .env
    ├── .env.example
    ├── vercel.json            # SPA routing fix for Vercel
    ├── vite.config.js
    └── package.json
```

---

## Step 1 — Set Up Neon Database

1. Go to [neon.tech](https://neon.tech) → Create account → New project
2. Copy your connection string (looks like `postgresql://...`)
3. Open the **SQL Editor** in Neon dashboard
4. Copy the entire contents of `backend/src/db/schema.sql` and run it
5. You should see tables: `users`, `subjects`, `subtopics`, `entries`

> The schema also runs automatically on server start via `initDB()`, so this step is optional but recommended to verify.

---

## Step 2 — Local Development

### Backend

```bash
cd backend
npm install

# Copy env file and fill in your values
cp .env.example .env
```

Edit `backend/.env`:
```
DATABASE_URL=postgresql://neondb_owner:YOUR_PASSWORD@YOUR_HOST/neondb?sslmode=require&channel_binding=require
JWT_SECRET=your_long_random_secret_here
PORT=4000
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

Start backend:
```bash
npm run dev
# Server runs on http://localhost:4000
# Visit http://localhost:4000/health to verify
```

### Frontend

```bash
cd frontend
npm install

# .env is already set for local dev
# VITE_API_URL=http://localhost:4000
```

Start frontend:
```bash
npm run dev
# App runs on http://localhost:5173
```

Open http://localhost:5173 → Sign up → Start using!

---

## Step 3 — Deploy Backend to Render

1. Push your project to GitHub

2. Go to [render.com](https://render.com) → New → **Web Service**

3. Connect your GitHub repo → Select the repo

4. Configure:
   - **Name**: `learnlog-backend`
   - **Root Directory**: `backend`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `node src/server.js`
   - **Instance Type**: Free (or Starter for production)

5. Add **Environment Variables** in Render dashboard:
   ```
   DATABASE_URL   = postgresql://neondb_owner:...full connection string...
   JWT_SECRET     = your_long_random_secret_here
   PORT           = 4000
   FRONTEND_URL   = https://your-app.vercel.app
   NODE_ENV       = production
   ```

6. Click **Create Web Service** → Wait for deployment

7. Note your backend URL: `https://learnlog-backend.onrender.com`

8. Test: visit `https://learnlog-backend.onrender.com/health`

### Prevent Render Free Tier Sleeping

Free Render services sleep after 15 minutes of inactivity. To keep it awake:
- Use [UptimeRobot](https://uptimerobot.com) (free) → Add HTTP monitor → URL: `https://your-backend.onrender.com/health` → Every 14 minutes

---

## Step 4 — Deploy Frontend to Vercel

1. Go to [vercel.com](https://vercel.com) → New Project → Import from GitHub

2. Configure:
   - **Root Directory**: `frontend`
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`

3. Add **Environment Variables**:
   ```
   VITE_API_URL = https://learnlog-backend.onrender.com
   ```

4. Click **Deploy** → Wait for build

5. Note your frontend URL: `https://learnlog.vercel.app`

6. **Go back to Render** → Update `FRONTEND_URL` env var to your Vercel URL → Redeploy

---

## Step 5 — Update CORS for Production

In `backend/src/server.js`, update the `allowedOrigins` array with your actual Vercel URL:

```js
const allowedOrigins = [
  process.env.FRONTEND_URL,
  'https://YOUR-APP-NAME.vercel.app',  // ← replace this
]
```

Commit and push → Render auto-redeploys.

---

## Environment Variables Reference

### Backend (`backend/.env`)

| Variable       | Description                        | Example                              |
|---------------|------------------------------------|--------------------------------------|
| `DATABASE_URL` | Neon PostgreSQL connection string  | `postgresql://user:pass@host/db?...` |
| `JWT_SECRET`   | Secret for signing JWT tokens      | Any long random string               |
| `PORT`         | Server port                        | `4000`                               |
| `FRONTEND_URL` | Allowed CORS origin                | `https://learnlog.vercel.app`        |
| `NODE_ENV`     | Environment                        | `production`                         |

### Frontend (`frontend/.env`)

| Variable        | Description          | Example                                      |
|----------------|----------------------|----------------------------------------------|
| `VITE_API_URL` | Backend API base URL | `https://learnlog-backend.onrender.com`      |

---

## Features

- **Auth** — JWT signup/login, bcrypt password hashing, protected routes
- **Subjects** — unlimited, with custom icon & colour, seeded on signup
- **Subtopics** — organised within subjects with key concepts and notes
- **Entries** — questions/concepts/theory with hint, steps, key points, tags, code
- **Tags** — free-form tagging per entry
- **Code viewer** — split-screen syntax-highlighted code panel
- **Revision tracking** — mark entries for revision, view them grouped by subject
- **Spaced review** — mark reviewed → auto-schedules next review (1→3→7→14→30 days)
- **Dark/light mode** — persistent per user in DB + localStorage
- **Loading/error states** — every page has proper skeleton states

---

## Common Issues

| Issue | Fix |
|-------|-----|
| CORS error in browser | Set `FRONTEND_URL` on Render to exact Vercel URL including `https://` |
| Vercel 404 on refresh | `vercel.json` with rewrites is already included |
| "Module not found" on Render | Ensure `Root Directory` is set to `backend` in Render settings |
| DB connection error | Check `DATABASE_URL` includes `?sslmode=require` |
| Token expired loops | JWT_SECRET must be same value across all deploys |
| Render sleeping | Use UptimeRobot to ping `/health` every 14 min |
