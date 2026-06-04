# AI-Genius 🚀
### MA216 – Web Engineering and AI | Assignment 03
**JWT Authentication, Token Lifecycle & Role-Based Access Control**

---

## Project Structure

```
ai-genius/
├── src/
│   ├── server.js                   # Entry point — starts the server
│   ├── app.js                      # Express app setup, routes, error handler
│   ├── config/
│   │   └── jwt.js                  # Token generation & verification helpers
│   ├── controllers/
│   │   ├── authController.js       # Login, Refresh, Logout logic
│   │   └── aiController.js         # Mock AI endpoint handlers
│   ├── middleware/
│   │   ├── authMiddleware.js       # protect + restrictTo middleware
│   │   └── errorMiddleware.js      # Centralized error handler
│   ├── models/
│   │   └── userModel.js            # Mock in-memory database + token whitelist
│   └── routes/
│       ├── authRoutes.js           # /api/auth/*
│       └── aiRoutes.js             # /api/ai/*
├── postman/
│   └── AI-Genius-Collection.json   # Postman collection for testing
├── .env                            # Secret keys (DO NOT commit)
├── .env.example                    # Template for environment variables
├── .gitignore
└── package.json
```

---

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Up Environment Variables
```bash
cp .env.example .env
# Edit .env and set your own secret keys
```

### 3. Start the Server
```bash
# Development (auto-restart on changes)
npm run dev

# Production
npm start
```

Server runs at: **http://localhost:5000**

---

## Test Accounts

| Email | Password | Role |
|-------|----------|------|
| admin@ai-genius.com | Admin@123 | Admin |
| premium@ai-genius.com | Premium@123 | Premium_User |
| free@ai-genius.com | Free@123 | Free_User |

---

## API Endpoints

### Auth Routes

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login → returns Access Token + sets Refresh Token cookie |
| POST | `/api/auth/refresh` | Refresh → reads cookie → returns new Access Token |
| POST | `/api/auth/logout` | Logout → revokes Refresh Token, clears cookie |

### AI Routes (all require `Authorization: Bearer <token>`)

| Method | Endpoint | Allowed Roles |
|--------|----------|---------------|
| GET | `/api/ai/free-model` | Free_User, Premium_User, Admin |
| POST | `/api/ai/premium-model` | Premium_User, Admin |
| DELETE | `/api/ai/purge-cache` | Admin only |

---

## Testing with Postman

1. Open Postman → Import → Upload `postman/AI-Genius-Collection.json`
2. Run requests in order (1 → 12) to demonstrate the full workflow
3. The collection auto-saves the Access Token after login using a test script

---

## Security Features Implemented

- ✅ **Bcrypt password hashing** (salt rounds: 10)
- ✅ **Access Token** (15min) sent in JSON response body
- ✅ **Refresh Token** (7 days) in `httpOnly`, `secure`, `sameSite=strict` cookie
- ✅ **Refresh Token whitelist** (in-memory; use DB in production)
- ✅ **JWT_SECRET** & **JWT_REFRESH_SECRET** stored in `.env`
- ✅ **protect middleware** — verifies Bearer token on every protected route
- ✅ **restrictTo middleware** — RBAC factory for role enforcement
- ✅ **Centralized error handler** — clean JSON errors with 401/403 codes
- ✅ **No sensitive data in JWT payload** — only id, email, role

---

## Environment Variables

```env
PORT=5000
JWT_SECRET=<long random string>
JWT_REFRESH_SECRET=<different long random string>
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
```

> **Never commit your `.env` file to GitHub!** Only commit `.env.example`.
