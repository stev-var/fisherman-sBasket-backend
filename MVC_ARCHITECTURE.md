# MVC Architecture for Fisherman's Basket Backend

## Overview
This project follows a clean **Model-View-Controller (MVC)** architecture with a dedicated **Service Layer** for all database operations and business logic.

## Directory Structure

```
fishermans-basket-backend/
├── controllers/
│   ├── admin/
│   │   └── adminController.js       # Admin-specific business logic
│   ├── user/
│   │   └── userController.js        # User-specific business logic
│   └── cartController.js            # Cart management logic
│
├── services/
│   ├── admin/
│   │   ├── adminAuthService.js      # Admin authentication DB operations
│   │   └── adminService.js          # Admin management DB operations
│   └── user/
│       ├── userAuthService.js       # User authentication DB operations
│       ├── userService.js           # User profile DB operations
│       └── cartService.js           # Cart management DB operations
│
├── routes/
│   ├── admin/
│   │   └── adminRoutes.js           # Admin endpoints
│   ├── user/
│   │   └── userRoutes.js            # User endpoints (including cart)
│   ├── authRoutes.js                # Legacy auth routes
│   └── cartRoutes.js                # Legacy cart routes
│
├── models/                          # Sequelize models
│   ├── User.js
│   ├── CartItem.js
│   └── ...
│
├── middleware/                      # Authentication middleware
│   ├── userAuth.js
│   └── adminAuth.js
│
├── utils/                           # Utility functions
│   ├── jwtHelper.js
│   ├── responseHandler.js
│   └── ...
│
├── config/                          # Database configuration
│   └── database.js
│
└── server.js                        # Application entry point
```

## Architecture Layers

### 1. **Routes Layer** (`/routes`)
Defines API endpoints and HTTP methods. Routes are organized by user type:
- **User Routes** (`/api/users`)
  - `POST /auth/register` - User registration
  - `POST /auth/login` - User login
  - `GET /profile` - Get user profile
  - `PUT /profile` - Update user profile
  - `GET /sessions` - Get user sessions
  - `GET /cart` - Get cart items
  - `POST /cart/add` - Add to cart
  - `PUT /cart/:cartItemId` - Update cart item
  - `POST /cart/remove` - Remove from cart
  - `DELETE /cart/clear` - Clear entire cart
  - `GET /cart/summary` - Get cart summary

- **Admin Routes** (`/api/admin`)
  - `POST /auth/register` - Admin registration (requires secret)
  - `POST /auth/login` - Admin login
  - `GET /profile` - Get admin profile
  - `PUT /profile` - Update admin profile
  - `GET /admins` - Get all admins
  - `GET /users` - Get all users
  - `DELETE /users/:userId` - Delete user

### 2. **Controllers Layer** (`/controllers`)
Handles HTTP request/response logic:
- Receives requests from routes
- Calls appropriate service methods
- Formats responses using `sendSuccess()` or `sendError()`
- **Does NOT directly access database**

```javascript
exports.addToCart = async (req, res) => {
  const result = await CartService.addToCart(userId, cartData);
  sendSuccess(res, result, 'Item added', 200);
};
```

### 3. **Services Layer** (`/services`)
Contains all business logic and database operations:

#### User Services
- **userAuthService.js** - Handles user registration, login, password verification
- **userService.js** - Handles user profile management, session info
- **cartService.js** - Handles all cart operations (add, remove, clear, update)

#### Admin Services
- **adminAuthService.js** - Handles admin registration, login, secret validation
- **adminService.js** - Handles admin profile, user management, admin listing

**Key Principle**: All database queries and business logic live here, not in controllers.

### 4. **Models Layer** (`/models`)
Sequelize ORM models representing database tables:
- `User.js` - User table with isAdmin flag
- `CartItem.js` - Cart items with userId, productId, quantity, cleaningOption

### 5. **Middleware Layer** (`/middleware`)
Authentication and request processing:
- `userAuth.js` - JWT verification for user routes
- `adminAuth.js` - JWT verification for admin routes

### 6. **Utilities** (`/utils`)
Helper functions:
- `jwtHelper.js` - Token generation and validation
- `responseHandler.js` - Standardized response formatting

---

## Data Flow Example: Adding Item to Cart

```
1. HTTP Request
   POST /api/users/cart/add
   Headers: { Authorization: "Bearer token" }
   Body: { productId, quantity, cleaningOption }

2. Route Handler (userRoutes.js)
   → Applies userAuthMiddleware (validates JWT)
   → Calls cartController.addToCart()

3. Controller (cartController.js)
   → Extracts userId from req.user.id
   → Calls CartService.addToCart(userId, cartData)
   → Sends response

4. Service (cartService.js)
   → Validates user exists
   → Checks if item already in cart
   → Creates or updates CartItem in database
   → Returns result

5. Database (SQLite)
   → CartItem table updated/created
   → Returns to service

6. Response Flow
   cartService → controller → route → client
   { success: true, message: "Item added to cart successfully" }
```

## Authentication Architecture

### User Authentication Flow
1. User posts credentials to `/api/users/auth/register` or `//auth/login`
2. `UserAuthService` validates and creates/authenticates user
3. JWT token generated using `generateUserToken()`
4. Token sent to client
5. Client includes token in Authorization header for protected routes
6. `userAuthMiddleware` verifies token and attaches user info to `req.user`

### Admin Authentication Flow
- Same as user, but requires `adminSecret` for registration
- Uses `generateAdminToken()` for tokens
- Uses `adminAuthMiddleware` for verification
- Attaches admin info to `req.admin`

---

## Service Layer Structure

### UserAuthService
```javascript
class UserAuthService {
  static async register(userData) {}
  static async login(email, password) {}
  static async verifyPassword() {}
  static async validateUserExists() {}
}
```

### CartService
```javascript
class CartService {
  static async getCart(userId) {}
  static async addToCart(userId, cartData) {}
  static async removeFromCart(userId, cartItemId) {}
  static async updateCartItemQuantity(userId, itemId, quantity) {}
  static async clearCart(userId) {}
  static async getCartSummary(userId) {}
}
```

### AdminService & AdminAuthService
Similar structure for admin-specific operations.

---

## Benefits of This Architecture

1. **Separation of Concerns**
   - Routes handle HTTP only
   - Controllers handle request/response logic
   - Services handle business logic and DB operations

2. **Code Reusability**
   - Services can be used by multiple controllers
   - Easy to call services from other services

3. **Testing**
   - Easy to mock services in controller tests
   - Services can be tested independently

4. **Maintainability**
   - Changes to DB operations only affect services
   - Clear responsibility for each layer

5. **Scalability**
   - New features can follow same pattern
   - Easy to add middleware or new routes

---

## Best Practices Implemented

✅ **All DB operations in services** - Never query database directly from controllers
✅ **Authentication separated** - Distinct auth services for user and admin
✅ **Error handling** - Try-catch in all async operations
✅ **Input validation** - Validated in controllers and services
✅ **Standardized responses** - Using sendSuccess() and sendError()
✅ **JWT middleware** - Protects authenticated routes
✅ **Admin authorization** - Only admins can access admin routes

---

## How to Extend

### Adding a New Feature
1. Create controller in `/controllers` → calls service
2. Create service in `/services` → handles DB operations
3. Create/update route in `/routes` → calls controller
4. Models are already defined in `/models`

### Example: Adding Order Management
```
1. Create /services/user/orderService.js (DB operations)
2. Create /controllers/user/orderController.js (HTTP logic)
3. Add routes in /routes/user/userRoutes.js
4. Update Order model in /models/Order.js
```

---

## Authentication Tokens

- **User Token**: `generateUserToken(userId, email)` → includes user claim
- **Admin Token**: `generateAdminToken(adminId, email)` → includes admin claim
- Middleware verifies token and attaches to `req.user` or `req.admin`

---

## Testing the Structure

```bash
# Test user registration
curl -X POST http://localhost:5001/api/users/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@test.com","password":"pass123","name":"John"}'

# Test add to cart (with token)
curl -X POST http://localhost:5001/api/users/cart/add \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"productId":"fish1","quantity":2,"cleaningOption":"gutted"}'

# Test admin login
curl -X POST http://localhost:5001/api/admin/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@test.com","password":"adminpass"}'
```

---

## Notes

- Cart routes are nested under user routes (`/api/users/cart/...`)
- All protected routes require valid JWT token
- Admin operations require admin secret for registration
- Services handle all error cases with descriptive messages
- Database operations never exposed in controllers
