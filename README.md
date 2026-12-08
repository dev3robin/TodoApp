# TodoApp

A React (Vite) todo app with a Node.js + Express API backed by PostgreSQL.

## Setup

1. Start a PostgreSQL server. This project uses a Docker container on port 5433:
   ```sh
   docker run -d --name todoapp-db --restart unless-stopped \
     -e POSTGRES_PASSWORD=<choose-a-password> \
     -p 127.0.0.1:5433:5432 -v todoapp-pgdata:/var/lib/postgresql \
     postgres:18.6-alpine
   ```
2. Add the password to your pgpass file, not to the project
   (Windows: `%APPDATA%\postgresql\pgpass.conf`, macOS/Linux: `~/.pgpass`):
   ```
   localhost:5433:*:postgres:<your-password>
   ```
3. Copy `server/.env.example` to `server/.env` and adjust it if needed.
4. Install dependencies and set up the database:
   ```sh
   npm install
   npm run server:install
   npm run db:setup   # creates the todoapp database and tasks table
   npm run db:seed    # optional: adds sample tasks if the table is empty
   ```
5. Run the API and the frontend in two terminals:
   ```sh
   npm run server     # API on http://localhost:5000
   npm run dev        # app on http://localhost:5173
   ```

## API

Base URL: `http://localhost:5000/api`. The Vite dev server also forwards `/api` to it.

| Method | Path | Body | Response |
|---|---|---|---|
| GET | `/health` | | `{ "status": "ok" }` |
| GET | `/tasks?status=all\|open\|completed` | | `200` list of tasks (default `all`) |
| GET | `/tasks/:id` | | `200` task, `404` if not found |
| POST | `/tasks` | `{ "input": "Buy milk" }` | `201` created task |
| PATCH | `/tasks/:id` | `{ "input"?: string, "complete"?: boolean }` | `200` updated task, `404` if not found |
| DELETE | `/tasks/:id` | | `200` `{ "message": "Task deleted", "task": {...} }`, `404` if not found |

A task looks like `{ "id": 1, "input": "Buy milk", "complete": false }`.
Invalid input returns `400` with `{ "error": "..." }`.

Examples:
```sh
curl http://localhost:5000/api/tasks?status=open
curl -X POST -H "Content-Type: application/json" -d '{"input":"Buy milk"}' http://localhost:5000/api/tasks
curl -X PATCH -H "Content-Type: application/json" -d '{"complete":true}' http://localhost:5000/api/tasks/1
curl -X DELETE http://localhost:5000/api/tasks/1
```
