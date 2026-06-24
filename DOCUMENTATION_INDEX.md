# Documentation Index - Fisherman's Basket Backend

## 📚 Quick Navigation

### 🏗️ Architecture Documents
1. **[MVC_ARCHITECTURE.md](./MVC_ARCHITECTURE.md)** - Detailed architecture explanation
   - Directory structure
   - Architecture layers (Routes, Controllers, Services, Models, Middleware, Utils)
   - Data flow examples
   - Authentication architecture
   - Service layer structure
   - Testing guide

2. **[ARCHITECTURE_DIAGRAM.txt](./ARCHITECTURE_DIAGRAM.txt)** - Visual diagrams
   - Component relationships
   - Request/response flow
   - Data flow example (Add to Cart)
   - Key principles
   - File organization

3. **[STRUCTURE_SUMMARY.md](./STRUCTURE_SUMMARY.md)** - Implementation summary
   - What was done
   - Folder structure created
   - Updated routes with examples
   - Service classes listing
   - Controllers updated
   - Migration path
   - Benefits of architecture
   - Testing endpoints

### 👨‍💻 Developer Resources
4. **[DEVELOPER_GUIDE.md](./DEVELOPER_GUIDE.md)** - How to work with the codebase
   - Quick start guide
   - How to add new features (step-by-step example)
   - Service layer best practices
   - Controller best practices
   - Authentication flow explained
   - Testing endpoints
   - Error handling pattern
   - Common patterns
   - Debugging tips
   - File naming conventions

---

## 📁 Project Structure

### Services (`/services`)
All database operations happen here.

**User Services:**
- `services/user/userAuthService.js` - User registration, login, password operations
- `services/user/userService.js` - User profile, sessions management
- `services/user/cartService.js` - Cart operations (add, remove, update, clear)

**Admin Services:**
- `services/admin/adminAuthService.js` - Admin registration, login, secret validation
- `services/admin/adminService.js` - Admin profile, user management

### Controllers (`/controllers`)
HTTP request/response logic.

- `controllers/user/userController.js` - User endpoints
- `controllers/admin/adminController.js` - Admin endpoints
- `controllers/cartController.js` - Cart endpoints

### Routes (`/routes`)
API endpoint definitions.

- `routes/user/userRoutes.js` - User endpoints (auth, profile, cart)
- `routes/admin/adminRoutes.js` - Admin endpoints (auth, management)

### Models (`/models`)
Database models using Sequelize.

- `models/User.js` - User table
- `models/CartItem.js` - Cart items table

---

## 🔄 API Endpoints

### User Routes (`/api/users`)

**Authentication:**
- `POST /auth/register` - Register new user
- `POST /auth/login` - User login

**Profile:**
- `GET /profile` - Get user profile (protected)
- `PUT /profile` - Update user profile (protected)
- `GET /sessions` - Get user sessions (protected)

**Cart:**
- `GET /cart` - Get cart items (protected)
- `POST /cart/add` - Add to cart (protected)
- `PUT /cart/:cartItemId` - Update cart item quantity (protected)
- `POST /cart/remove` - Remove from cart (protected)
- `DELETE /cart/clear` - Clear entire cart (protected)
- `GET /cart/summary` - Get cart summary (protected)

### Admin Routes (`/api/admin`)

**Authentication:**
- `POST /auth/register` - Register admin (requires secret)
- `POST /auth/login` - Admin login

**Profile:**
- `GET /profile` - Get admin profile (protected)
- `PUT /profile` - Update admin profile (protected)

**Management:**
- `GET /admins` - Get all admins (protected)
- `GET /users` - Get all users (protected)
- `DELETE /users/:userId` - Delete user (protected)

---

## 🔐 Authentication

### User Authentication
1. POST `/api/users/auth/register` - Get JWT token
2. POST `/api/users/auth/login` - Get JWT token
3. Include token in `Authorization: Bearer <token>` header
4. `userAuthMiddleware` verifies and extracts `req.user.id`

### Admin Authentication
1. POST `/api/admin/auth/register` - Get JWT token (requires `adminSecret`)
2. POST `/api/admin/auth/login` - Get JWT token
3. Include token in `Authorization: Bearer <token>` header
4. `adminAuthMiddleware` verifies and extracts `req.admin.id`

---

## 🎯 Key Features

✅ **MVC Architecture** - Clean separation of concerns
✅ **Service Layer** - All DB operations in services
✅ **Separate Auth** - Distinct user and admin authentication
✅ **JWT Tokens** - Secure token-based authentication
✅ **Cart Management** - Full cart CRUD operations under user routes
✅ **Admin Functions** - User management and admin operations
✅ **Error Handling** - Consistent error handling and responses
✅ **Middleware** - Request logging and authentication
✅ **Standardized Responses** - Same format across all endpoints

---

## 🚀 Getting Started

### 1. Start the Server
```bash
npm install
npm run dev
```

Server runs on `http://localhost:5001`

### 2. Register a User
```bash
curl -X POST http://localhost:5001/api/users/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@test.com","password":"test123","name":"John"}'
```

### 3. Add Item to Cart
```bash
# Get token from login response, then:
curl -X POST http://localhost:5001/api/users/cart/add \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"productId":"fish1","quantity":2,"cleaningOption":"gutted"}'
```

### 4. Get Cart
```bash
curl -X GET http://localhost:5001/api/users/cart \
  -H "Authorization: Bearer <TOKEN>"
```

---

## 📖 How to Read These Documents

### For New Developers:
1. Start with **DEVELOPER_GUIDE.md** - Get hands-on understanding
2. Read **MVC_ARCHITECTURE.md** - Understand overall structure
3. View **ARCHITECTURE_DIAGRAM.txt** - See visual relationships

### For Understanding Specific Features:
1. Look up endpoint in **STRUCTURE_SUMMARY.md**
2. Find service class and read its code
3. Find controller and see how it calls service
4. Check route to see how it maps to controller

### For Adding New Features:
1. Follow example in **DEVELOPER_GUIDE.md** - "How to Add New Features"
2. Reference **Service Layer Best Practices** section
3. Check similar existing feature for pattern

---

## 🔧 Common Development Tasks

### Adding a New User Feature
1. Create service: `services/user/newFeatureService.js`
2. Create controller: `controllers/user/newFeatureController.js`
3. Add routes: Update `routes/user/userRoutes.js`
4. Create/update model: `models/NewFeature.js`

### Adding Admin Management Feature
1. Create service: `services/admin/adminFeatureService.js`
2. Create controller: `controllers/admin/adminController.js` (add method)
3. Add routes: Update `routes/admin/adminRoutes.js`

### Debugging
- Check service methods first (all DB logic)
- Verify middleware is applying (check JWT token)
- Use console.log in services
- Check error messages in responses

---

## 📊 Architecture Benefits

1. **Scalability** - Easy to add new features without affecting existing code
2. **Maintainability** - Clear responsibility for each layer
3. **Testability** - Services can be tested independently
4. **Reusability** - Services used by multiple controllers
5. **Debugging** - Easy to trace issues through layers
6. **Consistency** - Same pattern for all features

---

## 🚨 Important Notes

⚠️ **Never** query database directly from controllers
✅ **Always** use services for DB operations
✅ **Always** handle errors with try-catch
✅ **Always** use `sendSuccess()` and `sendError()` for responses
✅ **Always** validate input in services
✅ **Always** check middleware for protected routes

---

## 📝 File Checklist

**Services Created:**
- ✅ `services/user/userAuthService.js`
- ✅ `services/user/userService.js`
- ✅ `services/user/cartService.js`
- ✅ `services/admin/adminAuthService.js`
- ✅ `services/admin/adminService.js`

**Files Updated:**
- ✅ `controllers/user/userController.js`
- ✅ `controllers/admin/adminController.js`
- ✅ `controllers/cartController.js`
- ✅ `routes/user/userRoutes.js`
- ✅ `routes/admin/adminRoutes.js`
- ✅ `server.js`

**Documentation Created:**
- ✅ `MVC_ARCHITECTURE.md` - Detailed architecture
- ✅ `STRUCTURE_SUMMARY.md` - Implementation summary
- ✅ `ARCHITECTURE_DIAGRAM.txt` - Visual diagrams
- ✅ `DEVELOPER_GUIDE.md` - How to work with code
- ✅ `DOCUMENTATION_INDEX.md` - This file

---

## 💬 Questions?

Refer to:
- **What folder should X go in?** → STRUCTURE_SUMMARY.md
- **How do I add a feature?** → DEVELOPER_GUIDE.md
- **How does authentication work?** → MVC_ARCHITECTURE.md
- **What are the API endpoints?** → STRUCTURE_SUMMARY.md or MVC_ARCHITECTURE.md

---

## 📦 Next Steps

1. **Test all endpoints** - Use curl or Postman to verify functionality
2. **Add more services** - Products, Orders, etc. following same pattern
3. **Write tests** - Unit tests for services and controllers
4. **Add validation** - Input validation service
5. **Add logging** - Logger service for better debugging
6. **Deploy** - Deploy to production environment

---

**Architecture Implementation Complete! Happy Coding! 🎉**
