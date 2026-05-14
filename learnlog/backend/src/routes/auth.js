import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { query } from '../db/pool.js'
import { authMiddleware } from '../middleware/auth.js'

const router = Router()

const signToken = (userId, email) =>
  jwt.sign({ userId, email }, process.env.JWT_SECRET, { expiresIn: '7d' })

/* POST /api/auth/signup */
router.post('/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body
    if (!name || !email || !password)
      return res.status(400).json({ error: 'Name, email and password are required' })
    if (password.length < 6)
      return res.status(400).json({ error: 'Password must be at least 6 characters' })

    const exists = await query('SELECT id FROM users WHERE email = $1', [email.toLowerCase()])
    if (exists.rows.length > 0)
      return res.status(409).json({ error: 'Email already registered' })

    const hash = await bcrypt.hash(password, 12)
    const result = await query(
      'INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id, name, email, theme, created_at',
      [name.trim(), email.toLowerCase(), hash]
    )
    const user = result.rows[0]
    const token = signToken(user.id, user.email)

    // Seed default subjects for new user
    await seedDefaultSubjects(user.id)

    res.status(201).json({ token, user: { id: user.id, name: user.name, email: user.email, theme: user.theme } })
  } catch (err) {
    console.error('Signup error:', err)
    res.status(500).json({ error: 'Server error during signup' })
  }
})

/* POST /api/auth/login */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password)
      return res.status(400).json({ error: 'Email and password are required' })

    const result = await query('SELECT * FROM users WHERE email = $1', [email.toLowerCase()])
    if (result.rows.length === 0)
      return res.status(401).json({ error: 'Invalid email or password' })

    const user = result.rows[0]
    const valid = await bcrypt.compare(password, user.password)
    if (!valid)
      return res.status(401).json({ error: 'Invalid email or password' })

    const token = signToken(user.id, user.email)
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, theme: user.theme } })
  } catch (err) {
    console.error('Login error:', err)
    res.status(500).json({ error: 'Server error during login' })
  }
})

/* GET /api/auth/me */
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const result = await query('SELECT id, name, email, theme, created_at FROM users WHERE id = $1', [req.userId])
    if (result.rows.length === 0) return res.status(404).json({ error: 'User not found' })
    res.json({ user: result.rows[0] })
  } catch (err) {
    res.status(500).json({ error: 'Server error' })
  }
})

/* PATCH /api/auth/theme */
router.patch('/theme', authMiddleware, async (req, res) => {
  try {
    const { theme } = req.body
    if (!['dark', 'light'].includes(theme))
      return res.status(400).json({ error: 'Theme must be dark or light' })
    await query('UPDATE users SET theme = $1 WHERE id = $2', [theme, req.userId])
    res.json({ theme })
  } catch (err) {
    res.status(500).json({ error: 'Server error' })
  }
})

async function seedDefaultSubjects(userId) {
  const defaults = [
    { name: 'DSA',      icon: 'ti-binary-tree', color: '#6c5ce7', sort_order: 0 },
    { name: 'Backend',  icon: 'ti-server',       color: '#00cec9', sort_order: 1 },
    { name: 'Machine Learning', icon: 'ti-brain',color: '#fdcb6e', sort_order: 2 },
    { name: 'AI',       icon: 'ti-sparkles',     color: '#74b9ff', sort_order: 3 },
  ]
  for (const s of defaults) {
    await query(
      'INSERT INTO subjects (user_id, name, icon, color, sort_order) VALUES ($1, $2, $3, $4, $5)',
      [userId, s.name, s.icon, s.color, s.sort_order]
    )
  }
}

export default router
