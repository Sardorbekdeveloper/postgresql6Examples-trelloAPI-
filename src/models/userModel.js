// =========================================
// FILE: src/models/userModel.js
// PURPOSE: All raw SQL queries related to the "users" table.
//          Models never contain business logic - just database access.
// =========================================

import pool from "../config/db.js";

// Create a new user. Password must already be hashed before calling this.
export async function createUser({ name, email, hashedPassword }) {
  const query = `
    INSERT INTO users (name, email, password)
    VALUES ($1, $2, $3)
    RETURNING id, name, email, created_at, updated_at
  `;
  const { rows } = await pool.query(query, [name, email, hashedPassword]);
  return rows[0];
}

// Find a user by email - includes the password hash (needed for login comparison)
export async function findUserByEmail(email) {
  const query = `SELECT id, name, email, password, created_at, updated_at FROM users WHERE email = $1`;
  const { rows } = await pool.query(query, [email]);
  return rows[0];
}

// Find a user by id - excludes the password hash (safe to return to the client)
export async function findUserById(id) {
  const query = `SELECT id, name, email, created_at, updated_at FROM users WHERE id = $1`;
  const { rows } = await pool.query(query, [id]);
  return rows[0];
}

// Update a user's name and/or email
export async function updateUser(id, fields) {
  const keys = Object.keys(fields);
  const values = Object.values(fields);

  // Build "name = $1, email = $2" dynamically based on which fields were passed
  const setClause = keys.map((key, idx) => `${key} = $${idx + 1}`).join(", ");

  const query = `
    UPDATE users
    SET ${setClause}
    WHERE id = $${keys.length + 1}
    RETURNING id, name, email, created_at, updated_at
  `;
  const { rows } = await pool.query(query, [...values, id]);
  return rows[0];
}

// Delete a user (cascades to their boards, lists, and tasks)
export async function deleteUser(id) {
  const query = `DELETE FROM users WHERE id = $1 RETURNING id`;
  const { rows } = await pool.query(query, [id]);
  return rows[0];
}

// Get a paginated list of all users (admin / general listing use case)
export async function findAllUsers({ limit, offset }) {
  const query = `
    SELECT id, name, email, created_at, updated_at
    FROM users
    ORDER BY created_at DESC
    LIMIT $1 OFFSET $2
  `;
  const { rows } = await pool.query(query, [limit, offset]);
  return rows;
}

export async function countAllUsers() {
  const { rows } = await pool.query(`SELECT COUNT(*)::int AS count FROM users`);
  return rows[0].count;
}
