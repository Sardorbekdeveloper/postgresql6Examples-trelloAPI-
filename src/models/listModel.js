// =========================================
// FILE: src/models/listModel.js
// PURPOSE: All raw SQL queries related to the "lists" table.
// =========================================

import pool from "../config/db.js";

export async function createList({ title, boardId }) {
  const query = `
    INSERT INTO lists (title, board_id)
    VALUES ($1, $2)
    RETURNING id, title, board_id, created_at, updated_at
  `;
  const { rows } = await pool.query(query, [title, boardId]);
  return rows[0];
}

export async function findListById(id) {
  const query = `SELECT id, title, board_id, created_at, updated_at FROM lists WHERE id = $1`;
  const { rows } = await pool.query(query, [id]);
  return rows[0];
}

export async function findListsByBoard({ boardId, limit, offset }) {
  const query = `
    SELECT id, title, board_id, created_at, updated_at
    FROM lists
    WHERE board_id = $1
    ORDER BY created_at ASC
    LIMIT $2 OFFSET $3
  `;
  const { rows } = await pool.query(query, [boardId, limit, offset]);
  return rows;
}

export async function countListsByBoard(boardId) {
  const { rows } = await pool.query(
    `SELECT COUNT(*)::int AS count FROM lists WHERE board_id = $1`,
    [boardId]
  );
  return rows[0].count;
}

export async function updateList(id, fields) {
  const keys = Object.keys(fields);
  const values = Object.values(fields);
  const setClause = keys.map((key, idx) => `${key} = $${idx + 1}`).join(", ");

  const query = `
    UPDATE lists
    SET ${setClause}
    WHERE id = $${keys.length + 1}
    RETURNING id, title, board_id, created_at, updated_at
  `;
  const { rows } = await pool.query(query, [...values, id]);
  return rows[0];
}

export async function deleteList(id) {
  const query = `DELETE FROM lists WHERE id = $1 RETURNING id`;
  const { rows } = await pool.query(query, [id]);
  return rows[0];
}
