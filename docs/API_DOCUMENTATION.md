# API Documentation — Trello-like Backend

Base URL: `http://localhost:5000/api`

All protected routes require the header:
```
Authorization: Bearer <your_jwt_token>
```

All responses follow this shape:

**Success**
```json
{ "success": true, "message": "...", "data": {} }
```

**Failure**
```json
{ "success": false, "message": "...", "errors": [] }
```

---

## Health Check

### GET /health

Check that the server is running.

**No auth required.**

**Success 200**
```json
{
  "success": true,
  "message": "Server is running",
  "data": {
    "environment": "development",
    "timestamp": "2024-07-01T10:00:00.000Z"
  }
}
```

---

## Auth

### POST /auth/register

Create a new user account.

**No auth required.**

**Request Body**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password123!"
}
```

**Success 201**
```json
{
  "success": true,
  "message": "Registration successful. Welcome!",
  "data": {
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "created_at": "2024-07-01T10:00:00.000Z",
      "updated_at": "2024-07-01T10:00:00.000Z"
    },
    "token": "eyJhbGci..."
  }
}
```

**Error 409** — email already exists

**Error 400** — validation failure (weak password, missing fields, etc.)

---

### POST /auth/login

Authenticate and receive a JWT.

**No auth required.**

**Request Body**
```json
{
  "email": "john@example.com",
  "password": "Password123!"
}
```

**Success 200**
```json
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "user": { "id": 1, "name": "John Doe", "email": "john@example.com" },
    "token": "eyJhbGci..."
  }
}
```

**Error 401** — wrong email or password

---

### GET /auth/me

Get the currently logged-in user's profile.

**Protected.**

**Success 200**
```json
{
  "success": true,
  "message": "Authenticated user profile.",
  "data": {
    "user": { "id": 1, "name": "John Doe", "email": "john@example.com" }
  }
}
```

---

## Users

### GET /users

Get a paginated list of all users.

**Protected.**

**Query params:** `?page=1&limit=10`

**Success 200**
```json
{
  "success": true,
  "message": "Users retrieved successfully.",
  "data": {
    "users": [ { "id": 1, "name": "John Doe", "email": "john@example.com" } ],
    "pagination": {
      "totalItems": 2,
      "totalPages": 1,
      "currentPage": 1,
      "itemsPerPage": 10,
      "hasNextPage": false,
      "hasPrevPage": false
    }
  }
}
```

---

### GET /users/:id

Get a user by id.

**Protected.**

**Success 200**
```json
{
  "success": true,
  "message": "User retrieved successfully.",
  "data": { "user": { "id": 1, "name": "John Doe", "email": "john@example.com" } }
}
```

**Error 404** — user not found

---

### PUT /users/:id

Update name and/or email. Users can only update **their own** account.

**Protected.**

**Request Body** (at least one field required)
```json
{
  "name": "Johnny Doe",
  "email": "johnny@example.com"
}
```

**Success 200**
```json
{
  "success": true,
  "message": "User updated successfully.",
  "data": { "user": { "id": 1, "name": "Johnny Doe", "email": "johnny@example.com" } }
}
```

**Error 403** — trying to update another user's profile
**Error 409** — new email already in use

---

### DELETE /users/:id

Delete the authenticated user's account (own account only). Cascades to all boards, lists, and tasks.

**Protected.**

**Success 200**
```json
{ "success": true, "message": "User account deleted successfully.", "data": {} }
```

---

## Boards

### POST /boards

Create a new board.

**Protected.**

**Request Body**
```json
{
  "title": "Website Redesign",
  "description": "All tasks for the new website"
}
```

**Success 201**
```json
{
  "success": true,
  "message": "Board created successfully.",
  "data": {
    "board": {
      "id": 1,
      "title": "Website Redesign",
      "description": "All tasks for the new website",
      "user_id": 1,
      "created_at": "2024-07-01T10:00:00.000Z",
      "updated_at": "2024-07-01T10:00:00.000Z"
    }
  }
}
```

---

### GET /boards

Get the authenticated user's boards (paginated).

**Protected.**

**Query params:** `?page=1&limit=10`

**Success 200**
```json
{
  "success": true,
  "message": "Boards retrieved successfully.",
  "data": {
    "boards": [ { "id": 1, "title": "Website Redesign", "user_id": 1 } ],
    "pagination": { "totalItems": 1, "totalPages": 1, "currentPage": 1, "itemsPerPage": 10, "hasNextPage": false, "hasPrevPage": false }
  }
}
```

---

### GET /boards/:id

Get a single board by id (must be owned by the current user).

**Protected.**

**Error 403** — board belongs to another user
**Error 404** — board not found

---

### PUT /boards/:id

Update a board's title and/or description.

**Protected.**

**Request Body** (at least one field)
```json
{ "title": "New Title", "description": "New description" }
```

---

### DELETE /boards/:id

Delete a board. Cascades to all its lists and tasks.

**Protected.**

---

### GET /boards/:boardId/lists

Get all lists inside a specific board (paginated).

**Protected.**

**Query params:** `?page=1&limit=10`

---

## Lists

### POST /lists

Create a new list. `board_id` must be provided.

**Protected.**

**Request Body**
```json
{ "title": "Backlog", "board_id": 1 }
```

**Success 201**
```json
{
  "success": true,
  "message": "List created successfully.",
  "data": {
    "list": { "id": 1, "title": "Backlog", "board_id": 1, "created_at": "...", "updated_at": "..." }
  }
}
```

---

### GET /lists/:id

Get a single list by id.

**Protected.**

---

### PUT /lists/:id

Update a list's title.

**Protected.**

**Request Body**
```json
{ "title": "Sprint 1" }
```

---

### DELETE /lists/:id

Delete a list. Cascades to all its tasks.

**Protected.**

---

## Tasks

### POST /tasks

Create a new task. `list_id` must be provided.

**Protected.**

**Request Body**
```json
{
  "title": "Design homepage",
  "description": "Create wireframe in Figma",
  "status": "Pending",
  "list_id": 1
}
```

**Success 201**
```json
{
  "success": true,
  "message": "Task created successfully.",
  "data": {
    "task": {
      "id": 1,
      "title": "Design homepage",
      "description": "Create wireframe in Figma",
      "status": "Pending",
      "list_id": 1,
      "completed_at": null,
      "created_at": "...",
      "updated_at": "..."
    }
  }
}
```

---

### GET /tasks

Search and filter tasks (paginated). All query params are optional.

**Protected.**

**Query params:**

| Param     | Type    | Description                          |
|-----------|---------|--------------------------------------|
| status    | string  | Filter by: `Pending`, `In Progress`, `Done` |
| board_id  | integer | Filter by board                      |
| list_id   | integer | Filter by list                       |
| search    | string  | Case-insensitive search on title (ILIKE) |
| page      | integer | Page number (default: 1)             |
| limit     | integer | Items per page (default: 10, max: 100) |

**Example:** `GET /api/tasks?search=homepage&status=Pending&board_id=1&page=1&limit=5`

**Success 200**
```json
{
  "success": true,
  "message": "Tasks retrieved successfully.",
  "data": {
    "tasks": [
      {
        "id": 1,
        "title": "Design homepage",
        "status": "Pending",
        "list_id": 1,
        "completed_at": null,
        "created_at": "...",
        "updated_at": "..."
      }
    ],
    "pagination": {
      "totalItems": 1,
      "totalPages": 1,
      "currentPage": 1,
      "itemsPerPage": 5,
      "hasNextPage": false,
      "hasPrevPage": false
    }
  }
}
```

---

### GET /tasks/:id

Get a single task by id.

**Protected.**

---

### PUT /tasks/:id

Update a task. When `status` changes to `"Done"`, the PostgreSQL trigger automatically sets `completed_at`. When status changes away from `"Done"`, `completed_at` is reset to `null`.

**Protected.**

**Request Body** (at least one field)
```json
{
  "title": "Design homepage mockup",
  "status": "Done",
  "list_id": 2
}
```

---

### DELETE /tasks/:id

Delete a task.

**Protected.**

---

## Statistics

### GET /stats

Overall task statistics across the entire system.

**Protected.**

**Success 200**
```json
{
  "success": true,
  "message": "Global statistics retrieved successfully.",
  "data": {
    "stats": {
      "total_tasks": 10,
      "pending_tasks": 5,
      "in_progress_tasks": 3,
      "done_tasks": 2,
      "completed_percentage": 20,
      "pending_percentage": 50,
      "in_progress_percentage": 30
    }
  }
}
```

---

### GET /stats/boards

Stats for every board owned by the authenticated user.

**Protected.**

---

### GET /stats/boards/:id

Stats for a single board.

**Protected.**

**Success 200**
```json
{
  "success": true,
  "message": "Board statistics retrieved successfully.",
  "data": {
    "stats": {
      "board_id": 1,
      "board_title": "Website Redesign",
      "total_tasks": 5,
      "pending_tasks": 2,
      "in_progress_tasks": 2,
      "done_tasks": 1,
      "completed_percentage": 20,
      "pending_percentage": 40,
      "in_progress_percentage": 40
    }
  }
}
```

---

### GET /stats/lists/:id

Stats for a single list.

**Protected.**

---

## HTTP Status Code Reference

| Code | Meaning                        |
|------|--------------------------------|
| 200  | OK                             |
| 201  | Created                        |
| 400  | Bad Request / Validation Error |
| 401  | Unauthorized (no/bad token)    |
| 403  | Forbidden (wrong owner)        |
| 404  | Not Found                      |
| 409  | Conflict (duplicate entry)     |
| 500  | Internal Server Error          |
