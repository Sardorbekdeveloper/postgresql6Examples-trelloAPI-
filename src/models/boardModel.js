// =========================================
// FILE: src/models/boardModel.js
// PURPOSE: All raw SQL queries related to the "boards" table.
// =========================================

import pool from "../config/db.js";

export async function createBoard({ title, description, userId }) {
  const query = `
    INSERT INTO boards (title, description, user_id)
    VALUES ($1, $2, $3)
    RETURNING id, title, description, user_id, created_at, updated_at
  `;
  const { rows } = await pool.query(query, [title, description || null, userId]);
  return rows[0];
}

export async function findBoardById(id) {
  const query = `SELECT id, title, description, user_id, created_at, updated_at FROM boards WHERE id = $1`;
  const { rows } = await pool.query(query, [id]);
  return rows[0];
}

// Returns all boards belonging to a specific user, paginated
export async function findBoardsByUser({ userId, limit, offset }) {
  const query = `
    SELECT id, title, description, user_id, created_at, updated_at
    FROM boards
    WHERE user_id = $1
    ORDER BY created_at DESC
    LIMIT $2 OFFSET $3
  `;
  const { rows } = await pool.query(query, [userId, limit, offset]);
  return rows;
}

export async function countBoardsByUser(userId) {
  const { rows } = await pool.query(
    `SELECT COUNT(*)::int AS count FROM boards WHERE user_id = $1`,
    [userId]
  );
  return rows[0].count;
}

export async function updateBoard(id, fields) {
  const keys = Object.keys(fields);
  const values = Object.values(fields);
  const setClause = keys.map((key, idx) => `${key} = $${idx + 1}`).join(", ");

  const query = `
    UPDATE boards
    SET ${setClause}
    WHERE id = $${keys.length + 1}
    RETURNING id, title, description, user_id, created_at, updated_at
  `;
  const { rows } = await pool.query(query, [...values, id]);
  return rows[0];
}

export async function deleteBoard(id) {
  const query = `DELETE FROM boards WHERE id = $1 RETURNING id`;
  const { rows } = await pool.query(query, [id]);
  return rows[0];
}
