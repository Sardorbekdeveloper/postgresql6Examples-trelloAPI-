// =========================================
// FILE: src/models/taskModel.js
// PURPOSE: All raw SQL queries related to the "tasks" table,
//          including search, filtering, pagination, and statistics.
// =========================================

import pool from "../config/db.js";

export async function createTask({ title, description, status, listId }) {
  const query = `
    INSERT INTO tasks (title, description, status, list_id)
    VALUES ($1, $2, COALESCE($3, 'Pending'), $4)
    RETURNING id, title, description, status, list_id, completed_at, created_at, updated_at
  `;
  const { rows } = await pool.query(query, [
    title,
    description || null,
    status || null,
    listId,
  ]);
  return rows[0];
}

export async function findTaskById(id) {
  const query = `
    SELECT id, title, description, status, list_id, completed_at, created_at, updated_at
    FROM tasks
    WHERE id = $1
  `;
  const { rows } = await pool.query(query, [id]);
  return rows[0];
}

export async function updateTask(id, fields) {
  const keys = Object.keys(fields);
  const values = Object.values(fields);
  const setClause = keys.map((key, idx) => `${key} = $${idx + 1}`).join(", ");

  const query = `
    UPDATE tasks
    SET ${setClause}
    WHERE id = $${keys.length + 1}
    RETURNING id, title, description, status, list_id, completed_at, created_at, updated_at
  `;
  const { rows } = await pool.query(query, [...values, id]);
  return rows[0];
}

export async function deleteTask(id) {
  const query = `DELETE FROM tasks WHERE id = $1 RETURNING id`;
  const { rows } = await pool.query(query, [id]);
  return rows[0];
}

/**
 * Search + filter + paginate tasks.
 * Filters can combine: status, board_id (via lists join), list_id, search (ILIKE on title).
 * Uses parameterized queries throughout to prevent SQL injection.
 */
export async function findTasks({ userId, status, boardId, listId, search, limit, offset }) {
  const conditions = [];
  const values = [];
  let paramIndex = 1;

  // Base query joins lists AND boards so we can always scope results to the
  // authenticated user (b.user_id), and optionally filter by board_id/list_id.
  let baseFrom = `
    FROM tasks t
    INNER JOIN lists l ON t.list_id = l.id
    INNER JOIN boards b ON l.board_id = b.id
  `;

  // Always restrict to the current user's own boards - this is the main security boundary
  conditions.push(`b.user_id = $${paramIndex++}`);
  values.push(userId);

  if (status) {
    conditions.push(`t.status = $${paramIndex++}`);
    values.push(status);
  }

  if (boardId) {
    conditions.push(`l.board_id = $${paramIndex++}`);
    values.push(boardId);
  }

  if (listId) {
    conditions.push(`t.list_id = $${paramIndex++}`);
    values.push(listId);
  }

  if (search) {
    // ILIKE performs a case-insensitive search; wrapping with % does a "contains" match
    conditions.push(`t.title ILIKE $${paramIndex++}`);
    values.push(`%${search}%`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const dataQuery = `
    SELECT t.id, t.title, t.description, t.status, t.list_id, t.completed_at, t.created_at, t.updated_at
    ${baseFrom}
    ${whereClause}
    ORDER BY t.created_at DESC
    LIMIT $${paramIndex++} OFFSET $${paramIndex++}
  `;
  const dataValues = [...values, limit, offset];

  const countQuery = `
    SELECT COUNT(*)::int AS count
    ${baseFrom}
    ${whereClause}
  `;

  const [dataResult, countResult] = await Promise.all([
    pool.query(dataQuery, dataValues),
    pool.query(countQuery, values),
  ]);

  return {
    tasks: dataResult.rows,
    totalItems: countResult.rows[0].count,
  };
}

// ---------- STATISTICS QUERIES ----------

// Overall statistics across ALL tasks in the system
export async function getOverallStats() {
  const query = `
    SELECT
      COUNT(*)::int AS total_tasks,
      COUNT(*) FILTER (WHERE status = 'Pending')::int AS pending_tasks,
      COUNT(*) FILTER (WHERE status = 'In Progress')::int AS in_progress_tasks,
      COUNT(*) FILTER (WHERE status = 'Done')::int AS done_tasks
    FROM tasks
  `;
  const { rows } = await pool.query(query);
  return rows[0];
}

// Statistics for a single board, using the board_task_stats view
export async function getBoardStats(boardId) {
  const query = `SELECT * FROM board_task_stats WHERE board_id = $1`;
  const { rows } = await pool.query(query, [boardId]);
  return rows[0];
}

// Statistics for a single list, using the list_task_stats view
export async function getListStats(listId) {
  const query = `SELECT * FROM list_task_stats WHERE list_id = $1`;
  const { rows } = await pool.query(query, [listId]);
  return rows[0];
}

// Statistics for every board belonging to a specific user
export async function getStatsForUserBoards(userId) {
  const query = `
    SELECT bts.*
    FROM board_task_stats bts
    INNER JOIN boards b ON b.id = bts.board_id
    WHERE b.user_id = $1
    ORDER BY bts.board_id
  `;
  const { rows } = await pool.query(query, [userId]);
  return rows;
}
