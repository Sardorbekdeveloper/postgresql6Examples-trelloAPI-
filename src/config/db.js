// =========================================
// FILE: src/config/db.js
// PURPOSE: Create and export a single PostgreSQL connection pool
//          that the whole application will reuse.
// =========================================

import pkg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pkg;

// A "Pool" manages multiple client connections for us automatically.
// We never open raw connections manually; we always borrow one from the pool.
const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

// Log a friendly message the first time we successfully connect.
pool.on("connect", () => {
  console.log("✅ Connected to PostgreSQL database");
});

// Log any unexpected errors from idle clients so the app doesn't crash silently.
pool.on("error", (err) => {
  console.error("❌ Unexpected error on idle PostgreSQL client", err);
  process.exit(1);
});

export default pool;
