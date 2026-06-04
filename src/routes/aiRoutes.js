// src/routes/aiRoutes.js
const express = require("express");
const { getFreeModel, usePremiumModel, purgeCache } = require("../controllers/aiController");
const { protect, restrictTo } = require("../middleware/authMiddleware");

const router = express.Router();

// All routes below require a valid Access Token (protect runs first)

// GET  /api/ai/free-model    → All logged-in users
router.get("/free-model", protect, getFreeModel);

// POST /api/ai/premium-model → Premium_User and Admin only
router.post("/premium-model", protect, restrictTo("Premium_User", "Admin"), usePremiumModel);

// DELETE /api/ai/purge-cache → Admin only
router.delete("/purge-cache", protect, restrictTo("Admin"), purgeCache);

module.exports = router;
