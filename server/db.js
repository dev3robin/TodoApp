import pg from 'pg'
import pgpass from 'pgpass'

export const dbConfig = {
  host: process.env.PGHOST || 'localhost',
  port: Number(process.env.PGPORT) || 5433,
  user: process.env.PGUSER || 'postgres',
  database: process.env.PGDATABASE || 'todoapp',
}

// The password is never stored in the project. It comes from PGPASSWORD if set,
// otherwise from the user's pgpass file (%APPDATA%\postgresql\pgpass.conf on
// Windows, ~/.pgpass elsewhere, or the path in PGPASSFILE).
function readPgpass(config) {
  return new Promise((resolve, reject) => {
    pgpass(config, (password) => {
      if (password) return resolve(password)
      reject(new Error(
        `No password for ${config.user}@${config.host}:${config.port} found in your pgpass file`
      ))
    })
  })
}

// Builds connection settings, e.g. connectionConfig({ database: 'postgres' })
export function connectionConfig(overrides = {}) {
  const config = { ...dbConfig, ...overrides }
  return {
    ...config,
    password: process.env.PGPASSWORD || (() => readPgpass(config)),
  }
}

export const pool = new pg.Pool(connectionConfig())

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

// complete: true = only completed, false = only open, undefined = all
export async function getAllTasks({ complete } = {}) {
  const { rows } = typeof complete === 'boolean'
    ? await pool.query(`SELECT ${COLUMNS} FROM tasks WHERE complete = $1 ORDER BY id`, [complete])
    : await pool.query(`SELECT ${COLUMNS} FROM tasks ORDER BY id`)
  return rows
}

export async function getTaskById(id) {
  const { rows } = await pool.query(`SELECT ${COLUMNS} FROM tasks WHERE id = $1`, [id])
  return rows[0] ?? null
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

// Returns the deleted task, or null if it didn't exist
export async function deleteTask(id) {
  const { rows } = await pool.query(`DELETE FROM tasks WHERE id = $1 RETURNING ${COLUMNS}`, [id])
  return rows[0] ?? null
}
