# Request Flow & Authentication Diagram

## User Registration Flow

```
┌─────────────────────────────────────────────────────────────┐
│ Client                                                       │
│ POST /api/users/register                                    │
│ { email, password, name }                                  │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ↓
┌─────────────────────────────────────────────────────────────┐
│ server.js                                                   │
│ app.use('/api/users', userRoutes)                          │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ↓
┌─────────────────────────────────────────────────────────────┐
│ routes/user/userRoutes.js                                   │
│ router.post('/register', userController.register)          │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ↓
┌─────────────────────────────────────────────────────────────┐
│ controllers/user/userController.js                          │
│ 1. Validate input                                           │
│ 2. Hash password (bcrypt)                                  │
│ 3. Create user in database                                 │
│ 4. Generate JWT token                                      │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ├─→ Call: utils/jwtHelper.generateUserToken()
                 │
                 ↓
┌─────────────────────────────────────────────────────────────┐
│ utils/jwtHelper.js                                          │
│ jwt.sign({id, email, role:'user'}, JWT_SECRET, {exp:7d})  │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ↓
┌─────────────────────────────────────────────────────────────┐
│ Response                                                    │
│ {                                                           │
│   success: true,                                            │
│   message: "User registered successfully",                 │
│   data: { user, token }                                    │
│ }                                                           │
└─────────────────────────────────────────────────────────────┘
```

## User Login & Protected Route Flow

```
┌─────────────────────────────────────────────────────────────┐
│ Step 1: LOGIN                                               │
│ POST /api/users/login                                      │
│ { email, password }                                        │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ↓
┌─────────────────────────────────────────────────────────────┐
│ controllers/user/userController.js                          │
│ 1. Find user by email                                       │
│ 2. Compare password (bcrypt.compare)                       │
│ 3. Generate new token                                      │
│ 4. Return token to client                                  │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ↓
┌─────────────────────────────────────────────────────────────┐
│ Response                                                    │
│ {                                                           │
│   success: true,                                            │
│   message: "Login successful",                             │
│   data: { user, token: "eyJhbGc..." }                      │
│ }                                                           │
│                                                             │
│ Client stores token                                        │
└────────────────┬────────────────────────────────────────────┘
                 │
                 │
                 ↓
┌─────────────────────────────────────────────────────────────┐
│ Step 2: ACCESS PROTECTED ROUTE                              │
│ GET /api/users/profile                                     │
│ Header: Authorization: Bearer <token>                      │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ↓
┌─────────────────────────────────────────────────────────────┐
│ routes/user/userRoutes.js                                   │
│ router.get('/profile', userAuthMiddleware, controller...)  │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ↓
┌─────────────────────────────────────────────────────────────┐
│ middleware/userAuth.js                                      │
│ 1. Extract token from Authorization header                 │
│ 2. Verify token with JWT_SECRET                            │
│ 3. Check role === 'user'                                   │
│ 4. Set req.user = verified payload                         │
│ 5. Call next()                                             │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ↓
┌─────────────────────────────────────────────────────────────┐
│ controllers/user/userController.js                          │
│ 1. Access req.user.id from verified token                  │
│ 2. Query database for user                                 │
│ 3. Return user profile                                     │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ↓
┌─────────────────────────────────────────────────────────────┐
│ Response                                                    │
│ {                                                           │
│   success: true,                                            │
│   message: "Profile retrieved successfully",               │
│   data: { user: {...} }                                    │
│ }                                                           │
└─────────────────────────────────────────────────────────────┘
```

## Admin Authentication Flow

```
┌─────────────────────────────────────────────────────────────┐
│ ADMIN REGISTRATION (First Time)                             │
│ POST /api/admin/register                                   │
│ {                                                           │
│   email, password, name,                                   │
│   adminSecret: "admin_registration_secret_key_2026"       │
│ }                                                           │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ↓
┌─────────────────────────────────────────────────────────────┐
│ controllers/admin/adminController.js                        │
│ 1. Verify adminSecret matches ADMIN_REGISTER_SECRET        │
│ 2. Create admin user (isAdmin: true)                       │
│ 3. Generate ADMIN token (role: 'admin')                    │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ├─→ Call: utils/jwtHelper.generateAdminToken()
                 │
                 ↓
┌─────────────────────────────────────────────────────────────┐
│ utils/jwtHelper.js                                          │
│ jwt.sign(                                                   │
│   {id, email, role:'admin'},                               │
│   JWT_ADMIN_SECRET,                                        │
│   {expiresIn: '7d'}                                        │
│ )                                                           │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ↓
┌─────────────────────────────────────────────────────────────┐
│ Response: Admin token returned                              │
└─────────────────────────────────────────────────────────────┘
```

## Admin Protected Route Flow

```
┌─────────────────────────────────────────────────────────────┐
│ ADMIN OPERATION                                             │
│ GET /api/admin/users                                       │
│ Header: Authorization: Bearer <admin_token>                │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ↓
┌─────────────────────────────────────────────────────────────┐
│ routes/admin/adminRoutes.js                                 │
│ router.get('/users', adminAuthMiddleware, controller...)   │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ↓
┌─────────────────────────────────────────────────────────────┐
│ middleware/adminAuth.js                                     │
│ 1. Extract token from Authorization header                 │
│ 2. Verify token with JWT_ADMIN_SECRET                      │
│ 3. Check role === 'admin' (REQUIRED)                       │
│ 4. Set req.admin = verified payload                        │
│ 5. Call next()                                             │
│                                                             │
│ If role !== 'admin' or token invalid:                      │
│ Return 403 Forbidden or 401 Unauthorized                   │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ↓ (if authorized)
┌─────────────────────────────────────────────────────────────┐
│ controllers/admin/adminController.js                        │
│ 1. Access req.admin.id from verified token                 │
│ 2. Query database for all users                            │
│ 3. Return user list                                        │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ↓
┌─────────────────────────────────────────────────────────────┐
│ Response                                                    │
│ {                                                           │
│   success: true,                                            │
│   message: "Users retrieved successfully",                 │
│   data: { users, count }                                   │
│ }                                                           │
└─────────────────────────────────────────────────────────────┘
```

## Error Scenarios

### Scenario 1: Invalid or Missing Token
```
Client Request:
GET /api/users/profile
(No Authorization header)

↓

middleware/userAuth.js:
"Access Denied: No Authorization header provided."

↓

Response: 401 Unauthorized
{
  success: false,
  message: "Access Denied: No Authorization header provided.",
  error: null
}
```

### Scenario 2: Expired Token
```
Client Request:
GET /api/users/profile
Authorization: Bearer <expired_token>

↓

middleware/userAuth.js:
jwt.verify() throws error

↓

Response: 401 Unauthorized
{
  success: false,
  message: "Access Denied: Invalid or expired token.",
  error: null
}
```

### Scenario 3: User Token on Admin Route
```
Client Request:
GET /api/admin/users
Authorization: Bearer <user_token>

↓

middleware/adminAuth.js:
Verifies with JWT_ADMIN_SECRET (FAILS - signed with JWT_SECRET)

OR

Verified token has role: 'user' (not 'admin')

↓

Response: 401 or 403
{
  success: false,
  message: "Access Denied: Invalid or expired admin token."
            OR
            "Access Denied: Admin privileges required."
}
```

## Token Structure

### User Token
```javascript
{
  header: { alg: "HS256", typ: "JWT" },
  payload: {
    id: 1,
    email: "user@example.com",
    role: "user",
    iat: 1234567890,
    exp: 1234654290
  },
  signature: "..."
}
```

### Admin Token
```javascript
{
  header: { alg: "HS256", typ: "JWT" },
  payload: {
    id: 1,
    email: "admin@example.com",
    role: "admin",
    iat: 1234567890,
    exp: 1234654290
  },
  signature: "..."
}
```

## Key Differences

| Aspect | User | Admin |
|--------|------|-------|
| **Registration Endpoint** | `/api/users/register` | `/api/admin/register` (needs secret) |
| **JWT Secret** | `JWT_SECRET` | `JWT_ADMIN_SECRET` |
| **Token Role** | `role: 'user'` | `role: 'admin'` |
| **Auth Middleware** | `userAuth.js` | `adminAuth.js` |
| **Can Access Admin Routes** | ❌ No (rejected) | ✅ Yes |
| **Can Access User Routes** | ✅ Yes | ❌ No (rejected) |
| **Database Access** | Own profile + cart | All users + full DB |

## Response Format (All Endpoints)

### Success (200, 201)
```json
{
  "success": true,
  "message": "Description of what happened",
  "data": { /* actual response data */ }
}
```

### Error (400, 401, 403, 404, 500)
```json
{
  "success": false,
  "message": "User-friendly error message",
  "error": "Technical error details (if available)"
}
```
