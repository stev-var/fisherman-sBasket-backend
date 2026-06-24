# Fisherman's Basket Backend - Architecture Documentation

## Overview
This backend uses a **modular architecture** with separated concerns for **User** and **Admin** functionality while sharing common utilities and middleware.

## Project Structure

```
fishermans-basket-backend/
├── config/                    # Database configuration
│   └── database.js
├── controllers/               # Business logic
│   ├── admin/
│   │   └── adminController.js
│   ├── user/
│   │   └── userController.js
│   └── cartController.js      # Shared (can be used by both)
├── middleware/                # Authentication & common middleware
│   ├── adminAuth.js           # Admin-specific authentication
│   ├── userAuth.js            # User-specific authentication
│   └── authMiddleware.js      # Legacy (can be removed)
├── models/                    # Database models
│   ├── User.js
│   ├── UserSession.js
│   └── CartItem.js
├── routes/                    # API routes
│   ├── admin/
│   │   └── adminRoutes.js
│   ├── user/
│   │   └── userRoutes.js
│   └── cartRoutes.js          # Shared
├── utils/                     # Shared utilities
│   ├── jwtHelper.js           # JWT token generation & verification
│   └── responseHandler.js     # Consistent response formatting
├── server.js                  # Main entry point
├── .env                       # Environment variables
├── package.json
└── database.sqlite
```

## API Endpoints

### USER ROUTES (`/api/users`)

#### Public Endpoints
- **POST** `/api/users/register` - Register new user
- **POST** `/api/users/login` - Login user

#### Protected Endpoints (Requires User JWT Token)
- **GET** `/api/users/profile` - Get user profile
- **PUT** `/api/users/profile` - Update user profile
- **GET** `/api/users/sessions` - Get user sessions/devices

### ADMIN ROUTES (`/api/admin`)

#### Public Endpoints
- **POST** `/api/admin/register` - Register admin (requires admin secret)
- **POST** `/api/admin/login` - Login admin

#### Protected Endpoints (Requires Admin JWT Token)
- **GET** `/api/admin/profile` - Get admin profile
- **GET** `/api/admin/users` - Get all users
- **GET** `/api/admin/users/:userId` - Get specific user
- **PUT** `/api/admin/users/:userId` - Update user
- **DELETE** `/api/admin/users/:userId` - Delete user

## Authentication System

### User Authentication
- Uses **JWT_SECRET** from `.env`
- Token claims: `{ id, email, role: 'user' }`
- Token duration: 7 days
- Verified by `userAuth.js` middleware

### Admin Authentication
- Uses **JWT_ADMIN_SECRET** from `.env`
- Token claims: `{ id, email, role: 'admin' }`
- Token duration: 7 days
- Verified by `adminAuth.js` middleware
- Requires `role: 'admin'` in JWT

### Token Usage
Include in request header:
```
Authorization: Bearer <token>
```

## Environment Variables

```env
PORT=5001
JWT_SECRET=super_secret_fisherman_key_2026
JWT_ADMIN_SECRET=super_secret_admin_key_2026
ADMIN_REGISTER_SECRET=admin_registration_secret_key_2026
JWT_EXPIRES_IN=7d
DB_FILE=database.sqlite
```

## Shared Utilities

### jwtHelper.js
- `generateUserToken(userId, email)`
- `generateAdminToken(adminId, email)`
- `verifyUserToken(token)`
- `verifyAdminToken(token)`

### responseHandler.js
- `sendSuccess(res, data, message, statusCode)`
- `sendError(res, message, statusCode, error)`

## Setup & Run

```bash
npm install
npm start
```

Server runs on: http://localhost:5001
- User API: http://localhost:5001/api/users
- Admin API: http://localhost:5001/api/admin

## Key Features

✅ Separate authentication for users and admins
✅ Independent JWT secrets per role
✅ Shared utility functions and models
✅ Consistent error handling and response format
✅ Role-based access control
✅ Modular folder structure for scalability
