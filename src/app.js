// src/app.js
const express = require("express");
const cookieParser = require("cookie-parser");
const authRoutes = require("./routes/authRoutes");
const aiRoutes = require("./routes/aiRoutes");
const { errorHandler } = require("./middleware/errorMiddleware");

const app = express();

// ── Middleware ──────────────────────────────────────────────
app.use(express.json());          // Parse JSON request bodies
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());          // Parse cookies (needed for refresh token)

// ── Routes ──────────────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/ai", aiRoutes);

// ── Health Check ─────────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({
    message: "🚀 AI-Genius API is running!",
    version: "1.0.0",
    endpoints: {
      auth: {
        login: "POST /api/auth/login",
        refresh: "POST /api/auth/refresh",
        logout: "POST /api/auth/logout",
      },
      ai: {
        freeModel: "GET /api/ai/free-model",
        premiumModel: "POST /api/ai/premium-model",
        purgeCache: "DELETE /api/ai/purge-cache",
      },
    },
  });
});

// ── 404 Handler ──────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    status: "fail",
    message: `Route ${req.originalUrl} not found.`,
  });
});

// ── Centralized Error Handler (must be last) ─────────────────
app.use(errorHandler);

module.exports = app;
