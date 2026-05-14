import { Router } from 'express'
import { query } from '../db/pool.js'
import { authMiddleware } from '../middleware/auth.js'

const router = Router()
router.use(authMiddleware)

/* GET /api/subtopics?subjectId=xxx */
router.get('/', async (req, res) => {
  try {
    const { subjectId } = req.query
    let sql = 'SELECT * FROM subtopics WHERE user_id = $1'
    const params = [req.userId]
    if (subjectId) { sql += ' AND subject_id = $2'; params.push(subjectId) }
    sql += ' ORDER BY sort_order ASC, created_at ASC'
    const result = await query(sql, params)
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch subtopics' })
  }
})

/* POST /api/subtopics */
router.post('/', async (req, res) => {
  try {
    const { subjectId, name, notes = '', keyPoints = [] } = req.body
    if (!subjectId || !name?.trim()) return res.status(400).json({ error: 'subjectId and name required' })

    // Verify subject belongs to user
    const subj = await query('SELECT id FROM subjects WHERE id=$1 AND user_id=$2', [subjectId, req.userId])
    if (subj.rows.length === 0) return res.status(403).json({ error: 'Subject not found' })

    const countRes = await query('SELECT COUNT(*) FROM subtopics WHERE subject_id=$1', [subjectId])
    const sortOrder = parseInt(countRes.rows[0].count)

    const result = await query(
      'INSERT INTO subtopics (user_id, subject_id, name, notes, key_points, sort_order) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
      [req.userId, subjectId, name.trim(), notes, JSON.stringify(keyPoints), sortOrder]
    )
    res.status(201).json(result.rows[0])
  } catch (err) {
    res.status(500).json({ error: 'Failed to create subtopic' })
  }
})

/* PATCH /api/subtopics/:id */
router.patch('/:id', async (req, res) => {
  try {
    const { name, notes, keyPoints } = req.body
    const result = await query(
      `UPDATE subtopics SET
        name       = COALESCE($1, name),
        notes      = COALESCE($2, notes),
        key_points = COALESCE($3::jsonb, key_points)
       WHERE id=$4 AND user_id=$5 RETURNING *`,
      [name?.trim(), notes, keyPoints ? JSON.stringify(keyPoints) : null, req.params.id, req.userId]
    )
    if (result.rows.length === 0) return res.status(404).json({ error: 'Subtopic not found' })
    res.json(result.rows[0])
  } catch (err) {
    res.status(500).json({ error: 'Failed to update subtopic' })
  }
})

/* DELETE /api/subtopics/:id */
router.delete('/:id', async (req, res) => {
  try {
    const result = await query(
      'DELETE FROM subtopics WHERE id=$1 AND user_id=$2 RETURNING id',
      [req.params.id, req.userId]
    )
    if (result.rows.length === 0) return res.status(404).json({ error: 'Subtopic not found' })
    res.json({ deleted: true })
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete subtopic' })
  }
})

export default router
