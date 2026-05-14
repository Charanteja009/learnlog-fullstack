import { Router } from 'express'
import { query } from '../db/pool.js'
import { authMiddleware } from '../middleware/auth.js'

const router = Router()
router.use(authMiddleware)

/* GET /api/subjects */
router.get('/', async (req, res) => {
  try {
    const result = await query(
      'SELECT * FROM subjects WHERE user_id = $1 ORDER BY sort_order ASC, created_at ASC',
      [req.userId]
    )
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch subjects' })
  }
})

/* POST /api/subjects */
router.post('/', async (req, res) => {
  try {
    const { name, icon = 'ti-folder', color = '#6c5ce7' } = req.body
    if (!name?.trim()) return res.status(400).json({ error: 'Name is required' })

    const countRes = await query('SELECT COUNT(*) FROM subjects WHERE user_id = $1', [req.userId])
    const sortOrder = parseInt(countRes.rows[0].count)

    const result = await query(
      'INSERT INTO subjects (user_id, name, icon, color, sort_order) VALUES ($1,$2,$3,$4,$5) RETURNING *',
      [req.userId, name.trim(), icon, color, sortOrder]
    )
    res.status(201).json(result.rows[0])
  } catch (err) {
    res.status(500).json({ error: 'Failed to create subject' })
  }
})

/* PATCH /api/subjects/:id */
router.patch('/:id', async (req, res) => {
  try {
    const { name, icon, color } = req.body
    const result = await query(
      `UPDATE subjects SET
        name  = COALESCE($1, name),
        icon  = COALESCE($2, icon),
        color = COALESCE($3, color)
       WHERE id = $4 AND user_id = $5 RETURNING *`,
      [name?.trim(), icon, color, req.params.id, req.userId]
    )
    if (result.rows.length === 0) return res.status(404).json({ error: 'Subject not found' })
    res.json(result.rows[0])
  } catch (err) {
    res.status(500).json({ error: 'Failed to update subject' })
  }
})

/* DELETE /api/subjects/:id */
router.delete('/:id', async (req, res) => {
  try {
    const result = await query(
      'DELETE FROM subjects WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, req.userId]
    )
    if (result.rows.length === 0) return res.status(404).json({ error: 'Subject not found' })
    res.json({ deleted: true })
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete subject' })
  }
})

/* GET /api/subjects/stats — counts per subject */
router.get('/stats/all', async (req, res) => {
  try {
    const result = await query(`
      SELECT
        s.id, s.name, s.icon, s.color,
        COUNT(e.id)::int                               AS total,
        COUNT(e.id) FILTER (WHERE e.status='solved')::int AS solved,
        COUNT(e.id) FILTER (WHERE e.needs_revision)::int  AS revision,
        COUNT(st.id)::int                              AS subtopics
      FROM subjects s
      LEFT JOIN entries   e  ON e.subject_id  = s.id
      LEFT JOIN subtopics st ON st.subject_id = s.id
      WHERE s.user_id = $1
      GROUP BY s.id
      ORDER BY s.sort_order ASC
    `, [req.userId])
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch stats' })
  }
})

export default router
