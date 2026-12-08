import { Router } from 'express'
import { getAllTasks, createTask, updateTask, deleteTask } from '../db.js'

const router = Router()

// Reject ids that aren't positive integers before they reach the database
function parseId(req, res) {
  const id = Number(req.params.id)
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid task id' })
    return null
  }
  return id
}

// GET /api/tasks - list all tasks
router.get('/', async (req, res) => {
  res.json(await getAllTasks())
})

// POST /api/tasks - create a task { input }
router.post('/', async (req, res) => {
  const input = typeof req.body?.input === 'string' ? req.body.input.trim() : ''
  if (!input) {
    return res.status(400).json({ error: 'input is required' })
  }
  res.status(201).json(await createTask(input))
})

// PATCH /api/tasks/:id - update a task { input?, complete? }
router.patch('/:id', async (req, res) => {
  const id = parseId(req, res)
  if (id === null) return
  const { input, complete } = req.body ?? {}
  const task = await updateTask(id, {
    input: typeof input === 'string' && input.trim() ? input.trim() : null,
    complete: typeof complete === 'boolean' ? complete : null,
  })
  if (!task) {
    return res.status(404).json({ error: 'Task not found' })
  }
  res.json(task)
})

// DELETE /api/tasks/:id - delete a task
router.delete('/:id', async (req, res) => {
  const id = parseId(req, res)
  if (id === null) return
  if (!(await deleteTask(id))) {
    return res.status(404).json({ error: 'Task not found' })
  }
  res.status(204).end()
})

export default router
