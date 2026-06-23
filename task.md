# Fisherman's Basket Backend - Task Checklist

- `[x]` Initialize backend directory and configure `package.json`
- `[x]` Install dependencies (express, cors, dotenv, jsonwebtoken, bcryptjs, sqlite3, sequelize)
- `[x]` Create database connection configuration (`backend/config/database.js`)
- `[x]` Define Database Models in `backend/models/`:
  - `[x]` User Model (`User.js`)
  - `[x]` User Session Model (`UserSession.js`)
  - `[x]` Cart Item Model (`CartItem.js`)
- `[x]` Create Auth Middleware (`backend/middleware/authMiddleware.js`)
- `[x]` Implement Authentication Controllers & Routes in `backend/controllers/` and `backend/routes/`:
  - `[x]` `authController.js` (Register, Login, Session list)
  - `[x]` `authRoutes.js`
- `[x]` Implement Cart Controllers & Routes in `backend/controllers/` and `backend/routes/`:
  - `[x]` `cartController.js` (Add to cart, remove from cart, clear cart)
  - `[x]` `cartRoutes.js`
- `[x]` Create environment settings (`backend/.env`) and main entry file (`backend/server.js`)
- `[x]` Run test suite script to verify backend registers, logins, log device details, and manages cart correctly
