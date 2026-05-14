import { Router } from 'express'
import { query } from '../db/pool.js'
import { authMiddleware } from '../middleware/auth.js'

const router = Router()
router.use(authMiddleware)

const REVIEW_INTERVALS = [1, 3, 7, 14, 30]
const addDays = (d, n) => { const r = new Date(d); r.setDate(r.getDate() + n); return r }

/* GET /api/entries?subjectId=&subtopicId=&revision=true&due=true */
router.get('/', async (req, res) => {
  try {
    const { subjectId, subtopicId, revision, due } = req.query
    let conditions = ['e.user_id = $1']
    const params = [req.userId]
    let p = 2

    if (subjectId)   { conditions.push(`e.subject_id = $${p++}`);  params.push(subjectId) }
    if (subtopicId)  { conditions.push(`e.subtopic_id = $${p++}`); params.push(subtopicId) }
    if (revision === 'true') conditions.push('e.needs_revision = TRUE')
    if (due === 'true')      conditions.push(`e.review_at <= NOW()`)

    const sql = `
      SELECT e.*, s.name AS subject_name, s.color AS subject_color, s.icon AS subject_icon,
             st.name AS subtopic_name
      FROM entries e
      LEFT JOIN subjects  s  ON s.id  = e.subject_id
      LEFT JOIN subtopics st ON st.id = e.subtopic_id
      WHERE ${conditions.join(' AND ')}
      ORDER BY e.created_at DESC`

    const result = await query(sql, params)
    res.json(result.rows)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to fetch entries' })
  }
})

/* GET /api/entries/:id */
router.get('/:id', async (req, res) => {
  try {
    const result = await query(
      `SELECT e.*, s.name AS subject_name, s.color AS subject_color, s.icon AS subject_icon,
              st.name AS subtopic_name
       FROM entries e
       LEFT JOIN subjects  s  ON s.id  = e.subject_id
       LEFT JOIN subtopics st ON st.id = e.subtopic_id
       WHERE e.id = $1 AND e.user_id = $2`,
      [req.params.id, req.userId]
    )
    if (result.rows.length === 0) return res.status(404).json({ error: 'Entry not found' })
    res.json(result.rows[0])
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch entry' })
  }
})

/* POST /api/entries */
router.post('/', async (req, res) => {
  try {
    const {
      subjectId, subtopicId = null,
      title, type = 'question', difficulty = 'medium', status = 'revisit',
      hint = '', steps = [], keyPoints = [], tags = [],
      code = '', codeLanguage = 'python',
      timeComplexity = '', spaceComplexity = '',
      source = '', needsRevision = false,
    } = req.body

    if (!subjectId || !title?.trim()) return res.status(400).json({ error: 'subjectId and title required' })

    const reviewAt = addDays(new Date(), 1)
    const result = await query(`
      INSERT INTO entries
        (user_id, subject_id, subtopic_id, title, type, difficulty, status,
         hint, steps, key_points, tags, code, code_language,
         time_complexity, space_complexity, source, needs_revision, review_at, review_count)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
      RETURNING *`,
      [req.userId, subjectId, subtopicId, title.trim(), type, difficulty, status,
       hint, JSON.stringify(steps), JSON.stringify(keyPoints), JSON.stringify(tags),
       code, codeLanguage, timeComplexity, spaceComplexity, source,
       needsRevision, reviewAt, 0]
    )
    res.status(201).json(result.rows[0])
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to create entry' })
  }
})

/* PATCH /api/entries/:id */
router.patch('/:id', async (req, res) => {
  try {
    const {
      title, type, difficulty, status,
      hint, steps, keyPoints, tags,
      code, codeLanguage, timeComplexity, spaceComplexity,
      source, needsRevision, subtopicId,
    } = req.body

    const result = await query(`
      UPDATE entries SET
        title            = COALESCE($1,  title),
        type             = COALESCE($2,  type),
        difficulty       = COALESCE($3,  difficulty),
        status           = COALESCE($4,  status),
        hint             = COALESCE($5,  hint),
        steps            = COALESCE($6::jsonb, steps),
        key_points       = COALESCE($7::jsonb, key_points),
        tags             = COALESCE($8::jsonb, tags),
        code             = COALESCE($9,  code),
        code_language    = COALESCE($10, code_language),
        time_complexity  = COALESCE($11, time_complexity),
        space_complexity = COALESCE($12, space_complexity),
        source           = COALESCE($13, source),
        needs_revision   = COALESCE($14, needs_revision),
        subtopic_id      = COALESCE($15, subtopic_id)
      WHERE id=$16 AND user_id=$17 RETURNING *`,
      [
        title?.trim(), type, difficulty, status,
        hint,
        steps      ? JSON.stringify(steps)      : null,
        keyPoints  ? JSON.stringify(keyPoints)  : null,
        tags       ? JSON.stringify(tags)       : null,
        code, codeLanguage, timeComplexity, spaceComplexity,
        source, needsRevision, subtopicId,
        req.params.id, req.userId,
      ]
    )
    if (result.rows.length === 0) return res.status(404).json({ error: 'Entry not found' })
    res.json(result.rows[0])
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to update entry' })
  }
})

/* DELETE /api/entries/:id */
router.delete('/:id', async (req, res) => {
  try {
    const result = await query(
      'DELETE FROM entries WHERE id=$1 AND user_id=$2 RETURNING id',
      [req.params.id, req.userId]
    )
    if (result.rows.length === 0) return res.status(404).json({ error: 'Entry not found' })
    res.json({ deleted: true })
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete entry' })
  }
})

/* POST /api/entries/:id/toggle-revision */
router.post('/:id/toggle-revision', async (req, res) => {
  try {
    const result = await query(
      'UPDATE entries SET needs_revision = NOT needs_revision WHERE id=$1 AND user_id=$2 RETURNING id, needs_revision',
      [req.params.id, req.userId]
    )
    if (result.rows.length === 0) return res.status(404).json({ error: 'Entry not found' })
    res.json(result.rows[0])
  } catch (err) {
    res.status(500).json({ error: 'Failed to toggle revision' })
  }
})

/* POST /api/entries/:id/mark-reviewed */
router.post('/:id/mark-reviewed', async (req, res) => {
  try {
    const current = await query(
      'SELECT review_count FROM entries WHERE id=$1 AND user_id=$2',
      [req.params.id, req.userId]
    )
    if (current.rows.length === 0) return res.status(404).json({ error: 'Entry not found' })

    const count = current.rows[0].review_count || 0
    const interval = REVIEW_INTERVALS[Math.min(count, REVIEW_INTERVALS.length - 1)]
    const nextReview = addDays(new Date(), interval)

    const result = await query(
      `UPDATE entries SET status='solved', review_count=review_count+1,
       needs_revision=FALSE, review_at=$1 WHERE id=$2 AND user_id=$3 RETURNING *`,
      [nextReview, req.params.id, req.userId]
    )
    res.json(result.rows[0])
  } catch (err) {
    res.status(500).json({ error: 'Failed to mark reviewed' })
  }
})

/* GET /api/entries/dashboard/stats */
router.get('/dashboard/stats', async (req, res) => {
  try {
    const result = await query(`
      SELECT
        COUNT(*)::int                                     AS total,
        COUNT(*) FILTER (WHERE status='solved')::int      AS solved,
        COUNT(*) FILTER (WHERE needs_revision)::int       AS revision,
        COUNT(*) FILTER (WHERE review_at <= NOW())::int   AS due_reviews
      FROM entries WHERE user_id = $1
    `, [req.userId])
    res.json(result.rows[0])
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch stats' })
  }
})

export default router
