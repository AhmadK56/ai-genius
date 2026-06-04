// src/routes/authRoutes.js
const express = require("express");
const { login, refreshToken, logout } = require("../controllers/authController");

const router = express.Router();

// POST /api/auth/login       → Authenticate user, return tokens
// POST /api/auth/refresh     → Exchange refresh cookie for new access token
// POST /api/auth/logout      → Revoke refresh token and clear cookie

router.post("/login", login);
router.post("/refresh", refreshToken);
router.post("/logout", logout);

module.exports = router;
