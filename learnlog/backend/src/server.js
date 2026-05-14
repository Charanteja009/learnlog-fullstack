import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { initDB } from './db/init.js'
import authRoutes     from './routes/auth.js'
import subjectRoutes  from './routes/subjects.js'
import subtopicRoutes from './routes/subtopics.js'
import entryRoutes    from './routes/entries.js'

dotenv.config()

const app  = express()
const PORT = process.env.PORT || 4000

// ── CORS ──────────────────────────────────────────────────
const allowedOrigins = [
  'http://localhost:5173',                 // ALWAYS allow local Vite server
  'http://127.0.0.1:5173',                 // Alternative local IP
  'https://learnlog-fullstack.vercel.app', // Your live frontend
  process.env.FRONTEND_URL                 // Fallback for Render env variable
].filter(Boolean)

app.use(cors({
  origin: (origin, cb) => {
    // Allow no-origin requests
    if (!origin) return cb(null, true)
    
    // Check if the exact origin is in our allowed list
    if (allowedOrigins.includes(origin)) {
      return cb(null, true)
    }
    
    cb(new Error(`CORS blocked: ${origin}`))
  },
  credentials: true,
  methods: ['GET','POST','PATCH','PUT','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type','Authorization'],
}))

app.use(express.json({ limit: '2mb' }))
app.use(express.urlencoded({ extended: true }))

// ── Health check (keeps Render from sleeping, ping every 14 min) ──
app.get('/health', (_, res) => res.json({ status: 'ok', ts: new Date().toISOString() }))
app.get('/', (_, res) => res.json({ service: 'LearnLog API', version: '1.0.0' }))

// ── Routes ─────────────────────────────────────────────────
app.use('/api/auth',      authRoutes)
app.use('/api/subjects',  subjectRoutes)
app.use('/api/subtopics', subtopicRoutes)
app.use('/api/entries',   entryRoutes)

// ── 404 ────────────────────────────────────────────────────
app.use((req, res) => res.status(404).json({ error: `Route ${req.method} ${req.path} not found` }))

// ── Global error handler ───────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err)
  res.status(500).json({ error: 'Internal server error' })
})

// ── Boot ───────────────────────────────────────────────────
async function start() {
  try {
    await initDB()
    app.listen(PORT, () => console.log(`🚀 LearnLog API running on port ${PORT}`))
  } catch (err) {
    console.error('Failed to start server:', err)
    process.exit(1)
  }
}

start()
