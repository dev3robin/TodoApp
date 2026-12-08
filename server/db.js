import pg from 'pg'

export const dbConfig = {
  host: process.env.PGHOST || 'localhost',
  port: Number(process.env.PGPORT) || 5432,
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD,
  database: process.env.PGDATABASE || 'todo_app',
}

export const pool = new pg.Pool(dbConfig)

export const SCHEMA = `
  CREATE TABLE IF NOT EXISTS tasks (
    id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    input      TEXT        NOT NULL,
    complete   BOOLEAN     NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )
`

const COLUMNS = 'id, input, complete'

export async function initDb() {
  await pool.query(SCHEMA)
}

export async function getAllTasks() {
  const { rows } = await pool.query(`SELECT ${COLUMNS} FROM tasks ORDER BY id`)
  return rows
}

export async function createTask(input) {
  const { rows } = await pool.query(
    `INSERT INTO tasks (input) VALUES ($1) RETURNING ${COLUMNS}`,
    [input]
  )
  return rows[0]
}

// Only updates the fields that are provided (null = leave unchanged)
export async function updateTask(id, { input = null, complete = null }) {
  const { rows } = await pool.query(
    `UPDATE tasks
        SET input    = COALESCE($2, input),
            complete = COALESCE($3, complete)
      WHERE id = $1
      RETURNING ${COLUMNS}`,
    [id, input, complete]
  )
  return rows[0] ?? null
}

export async function deleteTask(id) {
  const { rowCount } = await pool.query('DELETE FROM tasks WHERE id = $1', [id])
  return rowCount > 0
}
