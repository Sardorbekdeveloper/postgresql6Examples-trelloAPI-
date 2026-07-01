# Trello-like Backend REST API

A full-featured Trello-like project management API built with **Express.js** and **PostgreSQL** (no ORM — raw SQL only). Designed for beginners who want to learn how a real backend API is structured.

---

## Project Description

This API lets users create boards, organize boards into lists, and track tasks inside those lists. Each task has a status (`Pending`, `In Progress`, `Done`) and the database automatically records when a task is completed using a PostgreSQL trigger.

### Features

- JWT authentication (register / login / protected routes)
- Full CRUD for Users, Boards, Lists, and Tasks
- Task search (case-insensitive, PostgreSQL `ILIKE`)
- Task filtering by status, board, and list
- Pagination on every list endpoint
- Task statistics with percentage calculations
- PostgreSQL triggers for `completed_at` and `updated_at`
- Parameterized queries (no SQL injection possible)
- Consistent JSON responses

---

## Folder Structure

```
project/
├── app.js                  # Express app (middleware + routes)
├── server.js               # Entry point (starts HTTP server)
├── package.json
├── .env.example
├── .gitignore
│
├── src/
│   ├── config/
│   │   └── db.js           # PostgreSQL connection pool
│   │
│   ├── controllers/        # Handle HTTP req/res, call services
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── boardController.js
│   │   ├── listController.js
│   │   ├── taskController.js
│   │   └── statsController.js
│   │
│   ├── middlewares/
│   │   ├── authMiddleware.js      # JWT protect middleware
│   │   ├── errorMiddleware.js     # Global error + 404 handler
│   │   └── validateMiddleware.js  # Joi validation factory
│   │
│   ├── models/             # Raw SQL queries (database layer)
│   │   ├── userModel.js
│   │   ├── boardModel.js
│   │   ├── listModel.js
│   │   └── taskModel.js
│   │
│   ├── routes/             # Express routers
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── boardRoutes.js
│   │   ├── listRoutes.js
│   │   ├── taskRoutes.js
│   │   └── statsRoutes.js
│   │
│   ├── services/           # Business logic layer
│   │   ├── authService.js
│   │   ├── userService.js
│   │   ├── boardService.js
│   │   ├── listService.js
│   │   ├── taskService.js
│   │   └── statsService.js
│   │
│   ├── validators/         # Joi schemas for every endpoint
│   │   ├── commonValidator.js
│   │   ├── userValidator.js
│   │   ├── boardValidator.js
│   │   ├── listValidator.js
│   │   └── taskValidator.js
│   │
│   └── utils/
│       ├── apiResponse.js  # sendSuccess / sendError helpers
│       ├── AppError.js     # Custom error class
│       ├── asyncHandler.js # Wraps async controllers
│       ├── jwt.js          # signToken / verifyToken
│       └── pagination.js   # Page/limit parsing + meta
│
├── database/
│   ├── sql/
│   │   ├── 00_create_database.sql
│   │   ├── 01_schema.sql   # Tables, enums, indexes
│   │   └── 03_views.sql    # Statistics views
│   ├── triggers/
│   │   └── 02_triggers.sql # updated_at + completed_at triggers
│   └── seed/
│       └── 04_seed.sql     # Sample users, boards, lists, tasks
│
└── docs/
    ├── API_DOCUMENTATION.md
    └── ER_DIAGRAM.md
```

---

## Installation

### 1. Install Node.js

Download and install Node.js v18 or newer from https://nodejs.org

Verify:
```bash
node --version   # should print v18.x or higher
npm --version
```

### 2. Install PostgreSQL

**macOS (Homebrew):**
```bash
brew install postgresql@15
brew services start postgresql@15
```

**Ubuntu / Debian:**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

**Windows:** Download the installer from https://www.postgresql.org/download/windows/

### 3. Clone or download this project

```bash
# If you received this as a folder, just cd into it:
cd project
```

### 4. Install Node packages

```bash
npm install
```

### 5. Configure environment variables

```bash
cp .env.example .env
```

Open `.env` and fill in your real values:

```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=trello_clone
DB_USER=postgres
DB_PASSWORD=your_actual_password

JWT_SECRET=replace_with_a_long_random_string_like_this_abc123xyz
JWT_EXPIRES_IN=7d

BCRYPT_SALT_ROUNDS=10
```

> **Tip:** Generate a strong JWT secret with:
> ```bash
> node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
> ```

---

## Database Setup

### Step 1 — Create the database

```bash
psql -U postgres -f database/sql/00_create_database.sql
```

Or manually in psql:
```sql
CREATE DATABASE trello_clone;
```

### Step 2 — Import schema (tables, enums, indexes)

```bash
psql -U postgres -d trello_clone -f database/sql/01_schema.sql
```

### Step 3 — Import triggers

```bash
psql -U postgres -d trello_clone -f database/triggers/02_triggers.sql
```

### Step 4 — Import views (for statistics)

```bash
psql -U postgres -d trello_clone -f database/sql/03_views.sql
```

### Step 5 — (Optional) Load sample data

```bash
psql -U postgres -d trello_clone -f database/seed/04_seed.sql
```

This inserts 2 users, 3 boards, 7 lists, and 10 tasks so you can test immediately.

Seed login credentials:
```
email: john@example.com
password: Password123!
```

---

## Run the Server

### Development (auto-restarts on file changes)
```bash
npm run dev
```

### Production
```bash
npm start
```

The server starts on: `http://localhost:5000`

Health check: `http://localhost:5000/api/health`

---

## How Authentication Works

1. The client sends `POST /api/auth/register` or `POST /api/auth/login` with email and password.
2. The server returns a **JWT** (JSON Web Token) — a signed string that proves who you are.
3. For every protected API call, the client sends the token in a header:
   ```
   Authorization: Bearer eyJhbGci...
   ```
4. The `protect` middleware verifies the token signature and expiry, then fetches the user from the database and attaches them to `req.user`.
5. If the token is missing, invalid, or expired, the API returns **401 Unauthorized**.

Passwords are **never** stored as plain text. bcrypt hashes them with a configurable number of salt rounds before saving.

---

## How Triggers Work

Two trigger functions run inside PostgreSQL automatically — no application code needed:

### `set_updated_at()`
Fires `BEFORE UPDATE` on every table. Sets `updated_at = CURRENT_TIMESTAMP`. You never need to set this manually.

### `set_task_completed_at()`
Fires `BEFORE UPDATE` on the `tasks` table:
- If `status` changes **to** `'Done'` → sets `completed_at = CURRENT_TIMESTAMP`
- If `status` changes **away from** `'Done'` → resets `completed_at = NULL`

### `set_task_completed_at_on_insert()`
Fires `BEFORE INSERT` on `tasks`:
- If a task is inserted with `status = 'Done'` → sets `completed_at` immediately.

You can verify this is working by updating a task's status via the API and checking the response — `completed_at` will be set or cleared automatically.

---

## How Statistics Work

Statistics are computed by two PostgreSQL **views** (`board_task_stats` and `list_task_stats`) that aggregate task counts per board and per list. The application reads from these views and adds percentage calculations:

- `completed_percentage = (done_tasks / total_tasks) * 100`
- `pending_percentage = (pending_tasks / total_tasks) * 100`

| Endpoint              | Description                                  |
|-----------------------|----------------------------------------------|
| `GET /api/stats`      | All tasks system-wide                        |
| `GET /api/stats/boards`| Per-board stats for the current user        |
| `GET /api/stats/boards/:id` | Stats for one board                   |
| `GET /api/stats/lists/:id`  | Stats for one list                    |

---

## How Filtering Works

The `GET /api/tasks` endpoint accepts optional query parameters:

```
GET /api/tasks?status=Pending&board_id=1&list_id=2&page=1&limit=10
```

The SQL query builds its `WHERE` clause dynamically using only the filters the client actually provides. All values are passed as `$1`, `$2`, etc. parameters — never concatenated into the SQL string — which prevents SQL injection.

---

## How Search Works

```
GET /api/tasks?search=homepage
```

Translates to this SQL fragment:
```sql
WHERE t.title ILIKE $1   -- $1 = '%homepage%'
```

`ILIKE` is PostgreSQL's case-insensitive `LIKE`. The `%` wildcards on both sides make it a "contains" search. Combined with a `gin_trgm_ops` index on the title column, this is fast even on large tables.

---

## Testing with Postman

1. Import the base URL: `http://localhost:5000/api`
2. Register a user: `POST /api/auth/register`
3. Copy the `token` from the response
4. Set `Authorization` header to `Bearer <token>` on all subsequent requests
5. Create a board, create a list inside it, create tasks, update task status to `"Done"`, and watch `completed_at` appear in the response.

### Quick example sequence:

```
POST   /api/auth/register    { name, email, password }
POST   /api/auth/login       { email, password }
POST   /api/boards           { title, description }
POST   /api/lists            { title, board_id }
POST   /api/tasks            { title, list_id }
GET    /api/tasks?board_id=1
PUT    /api/tasks/1          { status: "Done" }     ← completed_at is set!
PUT    /api/tasks/1          { status: "Pending" }  ← completed_at is null!
GET    /api/stats/boards/1
```

---

## API Endpoint Summary

| Method | Path                          | Auth | Description                  |
|--------|-------------------------------|------|------------------------------|
| GET    | /api/health                   | No   | Health check                 |
| POST   | /api/auth/register            | No   | Register                     |
| POST   | /api/auth/login               | No   | Login                        |
| GET    | /api/auth/me                  | Yes  | Get current user             |
| GET    | /api/users                    | Yes  | List all users               |
| GET    | /api/users/:id                | Yes  | Get user by id               |
| PUT    | /api/users/:id                | Yes  | Update user (own only)       |
| DELETE | /api/users/:id                | Yes  | Delete user (own only)       |
| POST   | /api/boards                   | Yes  | Create board                 |
| GET    | /api/boards                   | Yes  | List own boards              |
| GET    | /api/boards/:id               | Yes  | Get board                    |
| PUT    | /api/boards/:id               | Yes  | Update board                 |
| DELETE | /api/boards/:id               | Yes  | Delete board                 |
| GET    | /api/boards/:boardId/lists    | Yes  | List board's lists           |
| POST   | /api/lists                    | Yes  | Create list                  |
| GET    | /api/lists/:id                | Yes  | Get list                     |
| PUT    | /api/lists/:id                | Yes  | Update list                  |
| DELETE | /api/lists/:id                | Yes  | Delete list                  |
| POST   | /api/tasks                    | Yes  | Create task                  |
| GET    | /api/tasks                    | Yes  | Search/filter tasks          |
| GET    | /api/tasks/:id                | Yes  | Get task                     |
| PUT    | /api/tasks/:id                | Yes  | Update task                  |
| DELETE | /api/tasks/:id                | Yes  | Delete task                  |
| GET    | /api/stats                    | Yes  | Global stats                 |
| GET    | /api/stats/boards             | Yes  | All user board stats         |
| GET    | /api/stats/boards/:id         | Yes  | Single board stats           |
| GET    | /api/stats/lists/:id          | Yes  | Single list stats            |

---

## Best Practices Used in This Project

- **Parameterized queries** — `$1`, `$2` placeholders instead of string concatenation (prevents SQL injection)
- **No plain text passwords** — bcrypt hashes passwords before storing
- **Ownership checks** — users can only access their own data
- **Centralized error handling** — one place catches all errors
- **Consistent responses** — every response has the same `{ success, message, data }` shape
- **Layered architecture** — routes → controllers → services → models (each layer has one job)
- **Environment variables** — secrets never hard-coded

## Common Mistakes to Avoid

| Mistake                         | Correct Approach                        |
|---------------------------------|-----------------------------------------|
| `"SELECT * FROM users WHERE email = '" + email + "'"` | Use `$1` parameterized queries |
| Storing plain text passwords    | Always hash with bcrypt                 |
| Putting all logic in one file   | Separate into routes/controllers/services/models |
| Ignoring error handling         | Use `asyncHandler` + global error middleware |
| Hard-coding secrets in code     | Use `.env` and `dotenv`                 |
| Returning the password hash     | Remove `password` field before sending to client |

---

## Screenshots

> Add screenshots of Postman requests/responses here.

---

## Learning Notes

- **ES Modules** (`import`/`export`) are used instead of CommonJS (`require`). That's why `package.json` has `"type": "module"`.
- **`pg` Pool** is more efficient than opening a new connection for every request. The pool keeps connections alive and reuses them.
- **`asyncHandler`** is a simple wrapper so we don't need `try/catch` inside every controller function.
- **Joi** validates incoming data before it even reaches the controller, so the controller can trust that `req.body` is always the right shape.
- **Triggers** in PostgreSQL run inside the database engine itself — even if you update a row directly via `psql`, the trigger still fires.
