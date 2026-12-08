import express from 'express'
import tasksRouter from './routes/tasks.js'
import { initDb } from './db.js'

const app = express()
const PORT = process.env.PORT || 5000

app.disable('x-powered-by')

app.use(express.json())

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' })
})

app.use('/api/tasks', tasksRouter)

// Unknown routes
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' })
})

// Error handler
app.use((err, req, res, next) => {
  console.error(err)
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' })
})

try {
  await initDb()
} catch (err) {
  console.error(
    'Could not connect to PostgreSQL. Check that the todoapp-db container is running, ' +
    'the settings in server/.env, and the password line in your pgpass file.'
  )
  console.error(err.message || err.code)
  process.exit(1)
}

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
