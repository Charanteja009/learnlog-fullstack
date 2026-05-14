import { readFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import pool from './pool.js'

const __dirname = dirname(fileURLToPath(import.meta.url))

export async function initDB() {
  try {
    const schema = readFileSync(join(__dirname, 'schema.sql'), 'utf8')
    await pool.query(schema)
    console.log('✅ Database schema initialized')
  } catch (err) {
    console.error('❌ DB init error:', err.message)
    throw err
  }
}
