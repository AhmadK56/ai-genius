// src/middleware/authMiddleware.js
const { verifyAccessToken } = require("../config/jwt");

/**
 * TASK 2: Authentication Middleware — protect
 *
 * Reads the Authorization: Bearer <token> header,
 * verifies the JWT signature using JWT_SECRET,
 * and attaches the user payload to req.user.
 */
const protect = (req, res, next) => {
  // 1. Extract the token from the Authorization header
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      status: "error",
      message: "No token provided. Please log in to access this resource.",
    });
  }

  const token = authHeader.split(" ")[1]; // Get the part after "Bearer "

  try {
    // 2. Verify the token using the secret key
    const decoded = verifyAccessToken(token);

    // 3. Attach the decoded payload (id, email, role) to the request
    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
    };

    next(); // Token is valid — proceed to the route handler
  } catch (error) {
    // Handle specific JWT errors with appropriate status codes
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        status: "error",
        message: "Access token has expired. Please refresh your token.",
        code: "TOKEN_EXPIRED",
      });
    }

    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        status: "error",
        message: "Invalid token. Please log in again.",
        code: "TOKEN_INVALID",
      });
    }

    return res.status(401).json({
      status: "error",
      message: "Authentication failed.",
    });
  }
};

/**
 * TASK 4: Role-Based Access Control (RBAC) Middleware — restrictTo
 *
 * A middleware factory that accepts an array of allowed roles.
 * Must be used AFTER the protect middleware (requires req.user).
 *
 * Usage: router.get("/admin-only", protect, restrictTo("Admin"), handler)
 */
const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        status: "error",
        message: "You must be logged in.",
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        status: "error",
        message: `Access denied. This resource requires one of the following roles: [${roles.join(", ")}]. Your role is: ${req.user.role}.`,
        code: "INSUFFICIENT_PERMISSIONS",
      });
    }

    next(); // Role is authorized — proceed
  };
};

module.exports = { protect, restrictTo };
