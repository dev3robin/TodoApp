// Creates the database (if missing) and the tasks table.
// Run with: npm run db:setup
import pg from 'pg'
import { dbConfig, connectionConfig, SCHEMA } from '../db.js'

const { database } = dbConfig

// Connect to the default "postgres" database to create ours
const admin = new pg.Client(connectionConfig({ database: 'postgres' }))
await admin.connect()
const { rowCount } = await admin.query('SELECT 1 FROM pg_database WHERE datname = $1', [database])
if (rowCount === 0) {
  await admin.query(`CREATE DATABASE ${admin.escapeIdentifier(database)}`)
  console.log(`Created database "${database}"`)
} else {
  console.log(`Database "${database}" already exists`)
}
await admin.end()

// Create the table inside the app database
const client = new pg.Client(connectionConfig())
await client.connect()
await client.query(SCHEMA)
await client.end()
console.log('Table "tasks" is ready')
