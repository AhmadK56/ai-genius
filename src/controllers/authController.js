// src/controllers/authController.js
const bcrypt = require("bcryptjs");
const {
  findUserByEmail,
  addRefreshToken,
  isRefreshTokenValid,
  removeRefreshToken,
  findUserById,
} = require("../models/userModel");
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} = require("../config/jwt");

// ─────────────────────────────────────────────
// TASK 1: POST /api/auth/login
// ─────────────────────────────────────────────
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // 1. Validate request body
    if (!email || !password) {
      return res.status(400).json({
        status: "fail",
        message: "Please provide both email and password.",
      });
    }

    // 2. Find user in the mock database
    const user = findUserByEmail(email);
    if (!user) {
      return res.status(401).json({
        status: "fail",
        message: "Invalid email or password.",
      });
    }

    // 3. Compare plain password against the bcrypt hash
    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) {
      return res.status(401).json({
        status: "fail",
        message: "Invalid email or password.",
      });
    }

    // 4. Build the JWT payload (id, email, role — NO password)
    const payload = {
      id: user.id,
      email: user.email,
      role: user.role,
    };

    // 5. Generate Access Token (short-lived: 15 minutes)
    const accessToken = generateAccessToken(payload);

    // 6. Generate Refresh Token (long-lived: 7 days)
    const refreshToken = generateRefreshToken(payload);

    // 7. Save Refresh Token to the whitelist
    addRefreshToken(refreshToken);

    // 8. Send Refresh Token in a secure httpOnly cookie
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,      // Not accessible via JavaScript
      secure: process.env.NODE_ENV === "production", // HTTPS only in production
      sameSite: "strict",  // Protect against CSRF
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
    });

    // 9. Send Access Token in the JSON response body
    res.status(200).json({
      status: "success",
      message: "Login successful!",
      accessToken,           // Client stores this in memory (NOT localStorage)
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────
// TASK 3: POST /api/auth/refresh
// ─────────────────────────────────────────────
const refreshToken = (req, res, next) => {
  try {
    // 1. Read the Refresh Token from the secure httpOnly cookie
    const token = req.cookies.refreshToken;

    if (!token) {
      return res.status(401).json({
        status: "fail",
        message: "No refresh token found. Please log in again.",
      });
    }

    // 2. Check if the token is in our whitelist
    if (!isRefreshTokenValid(token)) {
      return res.status(403).json({
        status: "fail",
        message: "Refresh token is invalid or has been revoked. Please log in again.",
      });
    }

    // 3. Verify the token's signature and expiry
    const decoded = verifyRefreshToken(token);

    // 4. Look up the user to make sure they still exist
    const user = findUserById(decoded.id);
    if (!user) {
      return res.status(403).json({
        status: "fail",
        message: "User belonging to this token no longer exists.",
      });
    }

    // 5. Issue a brand-new Access Token
    const newAccessToken = generateAccessToken({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    res.status(200).json({
      status: "success",
      message: "Access token refreshed successfully.",
      accessToken: newAccessToken,
    });
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      // Remove expired token from whitelist
      removeRefreshToken(req.cookies.refreshToken);
      return res.status(401).json({
        status: "fail",
        message: "Refresh token has expired. Please log in again.",
        code: "REFRESH_TOKEN_EXPIRED",
      });
    }
    next(error);
  }
};

// ─────────────────────────────────────────────
// POST /api/auth/logout
// ─────────────────────────────────────────────
const logout = (req, res) => {
  const token = req.cookies.refreshToken;
  if (token) {
    removeRefreshToken(token); // Remove from whitelist
  }

  res.clearCookie("refreshToken");
  res.status(200).json({
    status: "success",
    message: "Logged out successfully.",
  });
};

module.exports = { login, refreshToken, logout };
