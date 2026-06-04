// src/server.js
require("dotenv").config();
const app = require("./app");
const { initDatabase } = require("./models/userModel");

const PORT = process.env.PORT || 5000;

// Hash passwords first, then start the server
initDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`
╔══════════════════════════════════════════════╗
║        AI-Genius API Server Started          ║
╠══════════════════════════════════════════════╣
║  URL   : http://localhost:${PORT}               ║
╠══════════════════════════════════════════════╣
║  Test Accounts:                              ║
║  admin@ai-genius.com    → Admin@123          ║
║  premium@ai-genius.com  → Premium@123        ║
║  free@ai-genius.com     → Free@123           ║
╚══════════════════════════════════════════════╝
    `);
  });
});
