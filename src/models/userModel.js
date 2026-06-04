// src/models/userModel.js
// Mock in-memory database
// Passwords are hashed at server startup using bcrypt
//
// Test Credentials:
//   admin@ai-genius.com     → Admin@123      (role: Admin)
//   premium@ai-genius.com   → Premium@123    (role: Premium_User)
//   free@ai-genius.com      → Free@123       (role: Free_User)

const bcrypt = require("bcryptjs");

// Raw passwords — hashed once at startup, never stored plain
const rawUsers = [
  { id: "1", email: "admin@ai-genius.com",   password: "Admin@123",   role: "Admin"        },
  { id: "2", email: "premium@ai-genius.com", password: "Premium@123", role: "Premium_User" },
  { id: "3", email: "free@ai-genius.com",    password: "Free@123",    role: "Free_User"    },
];

// This holds the users with bcrypt-hashed passwords
let users = [];

// Hash all passwords at startup (called once from server.js)
const initDatabase = async () => {
  users = await Promise.all(
    rawUsers.map(async (u) => ({
      ...u,
      password: await bcrypt.hash(u.password, 10),
    }))
  );
  console.log("✅ Database initialized — passwords hashed.");
};

// In-memory whitelist of valid refresh tokens
// In production: store these in your database
const refreshTokenWhitelist = new Set();

const findUserByEmail = (email) =>
  users.find((u) => u.email === email) || null;

const findUserById = (id) =>
  users.find((u) => u.id === id) || null;

const addRefreshToken    = (token) => refreshTokenWhitelist.add(token);
const isRefreshTokenValid = (token) => refreshTokenWhitelist.has(token);
const removeRefreshToken  = (token) => refreshTokenWhitelist.delete(token);

module.exports = {
  initDatabase,
  findUserByEmail,
  findUserById,
  addRefreshToken,
  isRefreshTokenValid,
  removeRefreshToken,
};
