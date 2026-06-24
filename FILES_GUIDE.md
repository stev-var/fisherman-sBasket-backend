# 📋 Complete Files Guide

## 📚 Documentation Files (New)

### 1. **README_NEW_STRUCTURE.md**
- **Purpose:** Quick overview of the new structure
- **When to read:** First! To get the big picture
- **Contains:** Directory tree, quick start, key benefits

### 2. **ARCHITECTURE.md**
- **Purpose:** Detailed architecture documentation
- **When to read:** When you need API endpoint details
- **Contains:** Full endpoint list, authentication methods, environment variables

### 3. **SETUP.md**
- **Purpose:** Installation and usage guide
- **When to read:** When setting up or testing the API
- **Contains:** Installation steps, curl examples, response formats, troubleshooting

### 4. **MIGRATION_GUIDE.md**
- **Purpose:** How to migrate from old to new structure
- **When to read:** If you have existing code using old endpoints
- **Contains:** Endpoint mapping, code examples, breaking changes, testing checklist

### 5. **REQUEST_FLOW.md**
- **Purpose:** Visual flow diagrams of how requests work
- **When to read:** When you need to understand the request lifecycle
- **Contains:** ASCII diagrams, token structure, error scenarios

### 6. **FILES_GUIDE.md** (This file)
- **Purpose:** Guide to all files in the project
- **When to read:** When you want to know what each file does

---

## 🔧 Core Application Files

### **server.js** ⭐ MODIFIED
```javascript
- Main entry point for the entire application
- Imports and mounts all routes
- Configures middleware
- Starts the database sync and server

Changes:
✓ Changed from /api/auth → /api/users
✓ Added /api/admin routes
✓ Added logging for new endpoints
```

---

## 📁 **routes/** Folder

### User Routes

**`routes/user/userRoutes.js`** ⭐ NEW
```javascript
- Handles all user-related routes
- Public: /register, /login
- Protected: /profile, /sessions
- Uses: userAuthMiddleware
```

### Admin Routes

**`routes/admin/adminRoutes.js`** ⭐ NEW
```javascript
- Handles all admin-related routes
- Public: /register (with secret), /login
- Protected: /profile, /users (CRUD)
- Uses: adminAuthMiddleware
```

### Shared Routes

**`routes/authRoutes.js` (DEPRECATED)**
- Old routes - kept for backward compatibility
- Can be removed after migration

**`routes/cartRoutes.js`** (No change)
- Shared cart functionality
- Used by both users and admins

---

## 🎮 **controllers/** Folder

### User Controller

**`controllers/user/userController.js`** ⭐ NEW
```javascript
Exports:
- register(req, res)         // Create new user
- login(req, res)            // Authenticate user
- getProfile(req, res)       // Get user info
- updateProfile(req, res)    // Update user info
- getSessions(req, res)      // Get user sessions

Uses: bcrypt for password hashing, jwtHelper for tokens
```

### Admin Controller

**`controllers/admin/adminController.js`** ⭐ NEW
```javascript
Exports:
- registerAdmin(req, res)    // Create admin (needs secret)
- loginAdmin(req, res)       // Authenticate admin
- getAdminProfile(req, res)  // Get admin info
- getAllUsers(req, res)      // List all users
- getUserById(req, res)      // Get specific user
- updateUserById(req, res)   // Update user
- deleteUserById(req, res)   // Delete user

Uses: bcrypt, jwtHelper, responseHandler
```

### Shared Controller

**`controllers/authController.js` (DEPRECATED)**
- Old controller - can be removed

**`controllers/cartController.js` (No change)**
- Shared cart logic

---

## 🔐 **middleware/** Folder

### User Authentication

**`middleware/userAuth.js`** ⭐ NEW
```javascript
Purpose: Validate user JWT tokens
- Extracts token from Authorization header
- Verifies with JWT_SECRET
- Ensures role === 'user'
- Sets req.user for downstream handlers
- Rejects tokens with role === 'admin'
```

### Admin Authentication

**`middleware/adminAuth.js`** ⭐ NEW
```javascript
Purpose: Validate admin JWT tokens
- Extracts token from Authorization header
- Verifies with JWT_ADMIN_SECRET
- Ensures role === 'admin'
- Sets req.admin for downstream handlers
- Rejects non-admin tokens
```

### Legacy

**`middleware/authMiddleware.js` (DEPRECATED)**
- Old middleware - can be removed

---

## 🛠️ **utils/** Folder

### JWT Helper

**`utils/jwtHelper.js`** ⭐ NEW
```javascript
Purpose: Centralized JWT token management

Exports:
- generateUserToken(userId, email)
  → Creates JWT with role: 'user'
  → Uses JWT_SECRET
  
- generateAdminToken(adminId, email)
  → Creates JWT with role: 'admin'
  → Uses JWT_ADMIN_SECRET
  
- verifyUserToken(token)
  → Validates user token
  
- verifyAdminToken(token)
  → Validates admin token

All tokens expire in 7 days
```

### Response Handler

**`utils/responseHandler.js`** ⭐ NEW
```javascript
Purpose: Consistent API response formatting

Exports:
- sendSuccess(res, data, message, statusCode)
  → Wraps successful responses
  → Includes: success, message, data
  
- sendError(res, message, statusCode, error)
  → Wraps error responses
  → Includes: success, message, error

Example:
sendSuccess(res, {user}, "User created", 201)
→ Returns JSON with success: true, message, data
```

---

## 💾 **models/** Folder (No changes)

**`models/User.js`**
- User database model
- Fields: id, email, password, name, isAdmin, status, etc.
- Used by both user and admin

**`models/CartItem.js`**
- Cart item model
- Shared between users and admins

**`models/UserSession.js`**
- Session tracking model
- Optional, for device/session management

---

## ⚙️ **config/** Folder (No changes)

**`config/database.js`**
- SQLite database configuration
- Initializes Sequelize ORM
- Syncs all models on startup

---

## 📁 **Root Configuration Files**

### **.env** ⭐ UPDATED
```
PORT=5001
JWT_SECRET=super_secret_fisherman_key_2026
JWT_ADMIN_SECRET=super_secret_admin_key_2026
ADMIN_REGISTER_SECRET=admin_registration_secret_key_2026
JWT_EXPIRES_IN=7d
DB_FILE=database.sqlite
```
New environment variables for separate auth

### **package.json** (No changes)
- Node dependencies
- Start script

### **.gitignore** (No changes)
- Files to exclude from git

### **database.sqlite**
- SQLite database file
- Auto-created on first run

### **task.md**
- Project task notes

### **test_api.js**
- API testing script (old)

---

## 📊 File Dependencies Map

```
server.js (entry point)
  ├─ routes/user/userRoutes.js
  │   ├─ controllers/user/userController.js
  │   │   ├─ utils/jwtHelper.js ✓ SHARED
  │   │   └─ utils/responseHandler.js ✓ SHARED
  │   └─ middleware/userAuth.js
  │       └─ utils/jwtHelper.js ✓ SHARED
  │
  ├─ routes/admin/adminRoutes.js
  │   ├─ controllers/admin/adminController.js
  │   │   ├─ utils/jwtHelper.js ✓ SHARED
  │   │   └─ utils/responseHandler.js ✓ SHARED
  │   └─ middleware/adminAuth.js
  │       └─ utils/jwtHelper.js ✓ SHARED
  │
  └─ routes/cartRoutes.js ✓ SHARED
      └─ controllers/cartController.js ✓ SHARED
```

---

## 🗂️ File Organization Summary

### ✨ New/Modified Files (12)
| File | Type | Purpose |
|------|------|---------|
| server.js | Modified | Main entry with new routes |
| .env | Modified | New JWT secrets |
| routes/user/userRoutes.js | New | User routes |
| routes/admin/adminRoutes.js | New | Admin routes |
| controllers/user/userController.js | New | User logic |
| controllers/admin/adminController.js | New | Admin logic |
| middleware/userAuth.js | New | User JWT validation |
| middleware/adminAuth.js | New | Admin JWT validation |
| utils/jwtHelper.js | New | Token management |
| utils/responseHandler.js | New | Response formatting |
| ARCHITECTURE.md | New | Architecture docs |
| SETUP.md | New | Setup guide |
| MIGRATION_GUIDE.md | New | Migration docs |
| REQUEST_FLOW.md | New | Flow diagrams |
| README_NEW_STRUCTURE.md | New | Overview |
| FILES_GUIDE.md | New | This file |

### 📦 Existing Files (Unchanged)
| File | Purpose |
|------|---------|
| routes/cartRoutes.js | Cart functionality |
| controllers/cartController.js | Cart logic |
| models/* | Database models |
| config/database.js | DB configuration |
| package.json | Dependencies |
| .gitignore | Git config |

### ⚠️ Deprecated Files (Optional)
| File | Status | Action |
|------|--------|--------|
| routes/authRoutes.js | Old | Can delete after testing |
| controllers/authController.js | Old | Can delete after testing |
| middleware/authMiddleware.js | Old | Can delete after testing |

---

## 🚀 Quick File Navigation

**Want to...**
- Understand the architecture? → Read `ARCHITECTURE.md`
- Set up the project? → Read `SETUP.md`
- See request flows? → Read `REQUEST_FLOW.md`
- Migrate old code? → Read `MIGRATION_GUIDE.md`
- Add user routes? → Edit `routes/user/userRoutes.js`
- Add admin routes? → Edit `routes/admin/adminRoutes.js`
- Change user logic? → Edit `controllers/user/userController.js`
- Change admin logic? → Edit `controllers/admin/adminController.js`
- Add JWT features? → Edit `utils/jwtHelper.js`
- Change response format? → Edit `utils/responseHandler.js`
- Update secrets? → Edit `.env`
- Start server? → Run `npm start`

---

## ✅ Verification Checklist

After reviewing this guide, verify:
- [ ] All files exist (run `ls -la`)
- [ ] All syntax is valid (run `node -c` on JS files)
- [ ] Database syncs (start with `npm start`)
- [ ] Can register user (run curl example from SETUP.md)
- [ ] Can login user
- [ ] Can access protected route
- [ ] Can register admin
- [ ] Can access admin routes

---

**Last Updated:** June 24, 2026
**Status:** ✅ Complete
