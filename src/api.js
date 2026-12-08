const BASE_URL = '/api/tasks'

async function request(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error || `Request failed: ${res.status}`)
  }
  return res.status === 204 ? null : res.json()
}

export const getTasks = () => request(BASE_URL)

export const createTask = (input) =>
  request(BASE_URL, { method: 'POST', body: JSON.stringify({ input }) })

export const updateTask = (id, changes) =>
  request(`${BASE_URL}/${id}`, { method: 'PATCH', body: JSON.stringify(changes) })

export const deleteTask = (id) =>
  request(`${BASE_URL}/${id}`, { method: 'DELETE' })
