# Task API

REST API for tasks. Node 20.6+, Express 5, Zod.

## Run
```bash
npm install
cp .env.example .env
npm run dev      # watch mode
npm test
```

## Endpoints (`/api/v1/tasks`)
| Method | Path | Notes |
|---|---|---|
| POST | `/` | create, 201 + Location |
| GET | `/` | `?page&limit&status&search` |
| GET | `/:id` | 404 if missing |
| PATCH | `/:id` | partial update |
| DELETE | `/:id` | 204 |

Success: `{ "data": ..., "meta": ... }`. Error: `{ "error": { "code", "message", "details" } }`.

## Structure
```
src/
  config/env.js            validated env config
  errors/AppError.js       operational error type
  middleware/              validate, error handling
  modules/tasks/
    task.routes.js         URL -> controller + validation
    task.controller.js     HTTP in/out
    task.service.js        business rules
    task.repository.js     storage (in-memory, swappable)
    task.schema.js         zod schemas
  app.js                   app factory (DI)
  server.js                bootstrap + graceful shutdown
```
