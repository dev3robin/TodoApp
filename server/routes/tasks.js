import { Router } from 'express'
import { getAllTasks, getTaskById, createTask, updateTask, deleteTask } from '../db.js'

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

const STATUS_FILTERS = { all: undefined, open: false, completed: true }

// GET /api/tasks?status=all|open|completed - list tasks (default: all)
router.get('/', async (req, res) => {
  const status = req.query.status ?? 'all'
  if (!Object.hasOwn(STATUS_FILTERS, status)) {
    return res.status(400).json({ error: 'status must be one of: all, open, completed' })
  }
  res.json(await getAllTasks({ complete: STATUS_FILTERS[status] }))
})

// GET /api/tasks/:id - get one task
router.get('/:id', async (req, res) => {
  const id = parseId(req, res)
  if (id === null) return
  const task = await getTaskById(id)
  if (!task) {
    return res.status(404).json({ error: 'Task not found' })
  }
  res.json(task)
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
  const task = await deleteTask(id)
  if (!task) {
    return res.status(404).json({ error: 'Task not found' })
  }
  res.json({ message: 'Task deleted', task })
})

export default router
