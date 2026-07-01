// =========================================
// FILE: app.js
// PURPOSE: Create and configure the Express application.
//          This file sets up all middleware and routes, but does NOT
//          start the server — that is done in server.js.
//          Keeping them separate makes it easy to test the app without
//          actually listening on a port.
// =========================================

import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import dotenv from "dotenv";

// Route imports
import authRoutes from "./src/routes/authRoutes.js";
import userRoutes from "./src/routes/userRoutes.js";
import boardRoutes from "./src/routes/boardRoutes.js";
import listRoutes from "./src/routes/listRoutes.js";
import taskRoutes from "./src/routes/taskRoutes.js";
import statsRoutes from "./src/routes/statsRoutes.js";

// Error handling middleware (must come AFTER routes)
import { notFound, errorHandler } from "./src/middlewares/errorMiddleware.js";

// Load .env variables
dotenv.config();

const app = express();

// =========================================
// SECURITY MIDDLEWARE
// =========================================

// helmet sets secure HTTP response headers (e.g. prevents clickjacking, XSS, etc.)
app.use(helmet());

// cors allows browsers on different origins to call this API
// In production, replace "*" with your specific frontend domain.
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "*",
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// =========================================
// REQUEST PARSING MIDDLEWARE
// =========================================

// Parse incoming requests with JSON bodies (e.g. req.body)
app.use(express.json());

// Parse URL-encoded bodies (HTML form submissions)
app.use(express.urlencoded({ extended: true }));

// =========================================
// LOGGING MIDDLEWARE
// =========================================

// morgan logs every HTTP request to the console during development
if (process.env.NODE_ENV !== "test") {
  app.use(morgan("dev"));
}

// =========================================
// HEALTH CHECK ROUTE
// =========================================

// Simple route to check if the server is running (no auth required)
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is running",
    data: {
      environment: process.env.NODE_ENV || "development",
      timestamp: new Date().toISOString(),
    },
  });
});

// =========================================
// API ROUTES
// =========================================

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/boards", boardRoutes);
app.use("/api/lists", listRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/stats", statsRoutes);

// =========================================
// ERROR HANDLING (must be last)
// =========================================

// 404 handler: catches any request that didn't match a route above
app.use(notFound);

// Global error handler: catches errors thrown anywhere in the app
app.use(errorHandler);

export default app;
