// Adds a few sample tasks, but only if the tasks table is empty.
// Run with: npm run db:seed
import { pool, initDb } from '../db.js'

const SAMPLE_TASKS = [
  { input: 'Buy groceries', complete: false },
  { input: 'Finish the Express API', complete: true },
  { input: 'Register the todoapp server in pgAdmin', complete: false },
  { input: 'Read the PostgreSQL docs on indexes', complete: false },
  { input: 'Set up the project repository', complete: true },
]

try {
  await initDb()
  const { rows } = await pool.query('SELECT COUNT(*)::int AS count FROM tasks')
  if (rows[0].count > 0) {
    console.log(`Skipped: the tasks table already has ${rows[0].count} task(s).`)
  } else {
    for (const { input, complete } of SAMPLE_TASKS) {
      await pool.query('INSERT INTO tasks (input, complete) VALUES ($1, $2)', [input, complete])
    }
    console.log(`Added ${SAMPLE_TASKS.length} sample tasks.`)
  }
} finally {
  await pool.end()
}
