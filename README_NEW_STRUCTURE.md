# 🎣 Fisherman's Basket Backend - New Structure Summary

## ✨ What's New

Your backend has been restructured with:

1. **Separate User & Admin Folders** - Independent routes, controllers, and authentication
2. **Separate JWT Secrets** - Users and admins have different token secrets
3. **Common Utilities** - Shared JWT helpers and response handlers
4. **Modular Architecture** - Easy to scale and maintain

## 📁 Complete Directory Tree

```
fishermans-basket-backend/
│
├── 📚 Documentation
│   ├── ARCHITECTURE.md          ← Detailed architecture & endpoints
│   ├── SETUP.md                ← Installation & usage guide
│   ├── MIGRATION_GUIDE.md      ← How to migrate from old structure
│   └── README_NEW_STRUCTURE.md ← This file
│
├── 🛠️ Configuration
│   ├── .env                    ← Environment variables
│   ├── .gitignore
│   ├── package.json
│   ├── package-lock.json
│   └── database.sqlite         ← SQLite database
│
├── 📡 Core Server
│   └── server.js               ← Main entry point
│
├── 🗂️ Folder Structure
│
│   ├── config/
│   │   └── database.js         ← Database configuration
│   │
│   ├── models/                 ← Shared database models
│   │   ├── User.js
│   │   ├── UserSession.js
│   │   └── CartItem.js
│   │
│   ├── middleware/             ← Authentication & common middleware
│   │   ├── userAuth.js         ← User JWT validation ⭐
│   │   ├── adminAuth.js        ← Admin JWT validation ⭐
│   │   └── authMiddleware.js   ← Legacy (deprecated)
│   │
│   ├── utils/                  ← Shared utilities ⭐
│   │   ├── jwtHelper.js        ← Token generation & verification
│   │   └── responseHandler.js  ← Consistent response formatting
│   │
│   ├── routes/
│   │   ├── user/               ← User routes ⭐
│   │   │   └── userRoutes.js
│   │   │
│   │   ├── admin/              ← Admin routes ⭐
│   │   │   └── adminRoutes.js
│   │   │
│   │   └── cartRoutes.js       ← Shared cart routes
│   │
│   ├── controllers/
│   │   ├── user/               ← User business logic ⭐
│   │   │   └── userController.js
│   │   │
│   │   ├── admin/              ← Admin business logic ⭐
│   │   │   └── adminController.js
│   │   │
│   │   └── cartController.js   ← Shared cart logic
│   │
│   └── test_api.js             ← API testing file

⭐ = New or significantly changed
```

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start server
npm start

# 3. Server runs on http://localhost:5001
```

## 📡 API Endpoints Overview

### User API (`/api/users`)
```
POST   /register      - Register new user
POST   /login         - Login user
GET    /profile       - Get profile (protected)
PUT    /profile       - Update profile (protected)
GET    /sessions      - Get sessions (protected)
```

### Admin API (`/api/admin`)
```
POST   /register      - Register admin (needs secret)
POST   /login         - Login admin
GET    /profile       - Get admin profile (protected)
GET    /users         - Get all users (protected)
GET    /users/:id     - Get specific user (protected)
PUT    /users/:id     - Update user (protected)
DELETE /users/:id     - Delete user (protected)
```

## 🔐 Authentication

### User Authentication
```
- Uses: JWT_SECRET
- Token: { id, email, role: 'user' }
- Duration: 7 days
- Middleware: userAuth.js
```

### Admin Authentication
```
- Uses: JWT_ADMIN_SECRET
- Token: { id, email, role: 'admin' }
- Duration: 7 days
- Middleware: adminAuth.js
```

## 🎯 Example Requests

### Register User
```bash
curl -X POST http://localhost:5001/api/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "name": "John Doe"
  }'
```

### Login User
```bash
curl -X POST http://localhost:5001/api/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

### Use Token
```bash
curl -X GET http://localhost:5001/api/users/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Admin Operations
```bash
# Login Admin
curl -X POST http://localhost:5001/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@example.com", "password": "adminpass"}'

# Get All Users (with admin token)
curl -X GET http://localhost:5001/api/admin/users \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

## 🔄 Shared Code

All of these are shared between user and admin:

- **Models** - All database models in `/models`
- **Utils** - JWT helpers and response handlers in `/utils`
- **Cart Routes** - Cart functionality in `/routes/cartRoutes.js`

## 📝 Environment Variables

```env
PORT=5001
JWT_SECRET=super_secret_fisherman_key_2026
JWT_ADMIN_SECRET=super_secret_admin_key_2026
ADMIN_REGISTER_SECRET=admin_registration_secret_key_2026
JWT_EXPIRES_IN=7d
DB_FILE=database.sqlite
```

## ⚙️ Files Modified/Created

### Created Files ✨
- `routes/user/userRoutes.js`
- `routes/admin/adminRoutes.js`
- `controllers/user/userController.js`
- `controllers/admin/adminController.js`
- `middleware/userAuth.js`
- `middleware/adminAuth.js`
- `utils/jwtHelper.js`
- `utils/responseHandler.js`
- `.env` (updated with new secrets)
- `ARCHITECTURE.md`
- `SETUP.md`
- `MIGRATION_GUIDE.md`

### Modified Files 📝
- `server.js` - Updated with new routes

### Legacy Files (Still Present)
- `routes/authRoutes.js` - Old routes (can be removed after testing)
- `controllers/authController.js` - Old controller (can be removed)
- `middleware/authMiddleware.js` - Old middleware (deprecated)

## 🎓 Learn More

- 📖 **SETUP.md** - Complete setup & usage instructions
- 📖 **ARCHITECTURE.md** - Detailed architecture & all endpoints
- 📖 **MIGRATION_GUIDE.md** - How to migrate from old structure

## ✅ Verification Checklist

- [x] Directory structure created
- [x] User authentication implemented
- [x] Admin authentication implemented
- [x] Common utilities created
- [x] Server routes configured
- [x] Environment variables added
- [x] Documentation created
- [x] Syntax validated

## 🚀 Next Steps

1. **Test the API** - Use curl commands from SETUP.md
2. **Update Frontend** - Migrate to new endpoints
3. **Remove Old Code** - Delete authRoutes.js after testing (optional)
4. **Deploy** - Update secrets for production

## 💡 Key Benefits

✅ **Separation of Concerns** - User and admin logic separated
✅ **Scalability** - Easy to add more roles/endpoints
✅ **Code Reuse** - Common utilities shared
✅ **Security** - Different secrets for user/admin
✅ **Maintenance** - Clear folder structure
✅ **Documentation** - Comprehensive guides included

## 🆘 Need Help?

1. Check **SETUP.md** for installation issues
2. Check **ARCHITECTURE.md** for API questions
3. Check **MIGRATION_GUIDE.md** for migration help
4. Review curl examples in SETUP.md for testing

---

**Status:** ✅ Backend restructuring complete!

Ready to test? → Start with SETUP.md
Need details? → Check ARCHITECTURE.md
Migrating from old code? → See MIGRATION_GUIDE.md
