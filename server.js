// =========================================
// FILE: server.js
// PURPOSE: Entry point. Imports the configured Express app and
//          starts listening on the PORT defined in .env.
// =========================================

import dotenv from "dotenv";
dotenv.config();

import app from "./app.js";

// Import the pool so that the "connect" event fires on startup
// and we confirm the database connection early.
import pool from "./src/config/db.js";

const PORT = process.env.PORT || 5000;

// Test the database connection once before starting the HTTP server.
// If the connection fails, we log the error and exit so the problem is obvious.
pool.connect((err, client, release) => {
  if (err) {
    console.error("❌ Failed to connect to the database:", err.message);
    console.error("   Check your .env DB_* variables and make sure PostgreSQL is running.");
    process.exit(1);
  }

  release(); // release the client back to the pool

  // Start the HTTP server only after confirming the DB works
  app.listen(PORT, () => {
    console.log("");
    console.log("===========================================");
    console.log(`🚀  Server running on http://localhost:${PORT}`);
    console.log(`📋  Environment : ${process.env.NODE_ENV || "development"}`);
    console.log(`🔗  Health check: http://localhost:${PORT}/api/health`);
    console.log("===========================================");
    console.log("");
  });
});
