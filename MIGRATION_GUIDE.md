# Migration Guide - Old to New Structure

## What Changed?

### Old Structure
```
routes/
├── authRoutes.js      → Used for both users
└── cartRoutes.js

controllers/
├── authController.js  → Single auth for all
└── cartController.js

middleware/
└── authMiddleware.js  → Generic authentication
```

### New Structure
```
routes/
├── user/
│   └── userRoutes.js      → User routes
├── admin/
│   └── adminRoutes.js     → Admin routes
└── cartRoutes.js

controllers/
├── user/
│   └── userController.js  → User logic
├── admin/
│   └── adminController.js → Admin logic
└── cartController.js

middleware/
├── userAuth.js            → User-only auth
├── adminAuth.js           → Admin-only auth
└── authMiddleware.js      → Deprecated

utils/
├── jwtHelper.js           → NEW - Token helpers
└── responseHandler.js     → NEW - Response formatting
```

## Migration Steps

### Step 1: Old Endpoints → New Endpoints
| Old Endpoint | New Endpoint | Type |
|---|---|---|
| `POST /api/auth/register` | `POST /api/users/register` | User |
| `POST /api/auth/login` | `POST /api/users/login` | User |
| `GET /api/auth/profile` | `GET /api/users/profile` | User |
| `PUT /api/auth/profile` | `PUT /api/users/profile` | User |
| `GET /api/auth/sessions` | `GET /api/users/sessions` | User |
| N/A | `POST /api/admin/register` | Admin |
| N/A | `POST /api/admin/login` | Admin |
| N/A | `GET /api/admin/profile` | Admin |
| N/A | `GET /api/admin/users` | Admin |
| N/A | `GET /api/admin/users/:id` | Admin |
| N/A | `PUT /api/admin/users/:id` | Admin |
| N/A | `DELETE /api/admin/users/:id` | Admin |

### Step 2: Update Frontend/Client Code

**Old:**
```javascript
// Login
const response = await fetch('http://localhost:5001/api/auth/login', {
  method: 'POST',
  body: JSON.stringify({ email, password })
});
const { token } = await response.json();
```

**New (User):**
```javascript
// Login
const response = await fetch('http://localhost:5001/api/users/login', {
  method: 'POST',
  body: JSON.stringify({ email, password })
});
const { data } = await response.json();
const { token } = data;
```

**New (Admin):**
```javascript
// Login
const response = await fetch('http://localhost:5001/api/admin/login', {
  method: 'POST',
  body: JSON.stringify({ email, password })
});
const { data } = await response.json();
const { token } = data;
```

### Step 3: Middleware Import Changes

**Old:**
```javascript
const authMiddleware = require('./middleware/authMiddleware');
app.use('/api/auth', require('./routes/authRoutes'));
```

**New:**
```javascript
const userAuthMiddleware = require('./middleware/userAuth');
const adminAuthMiddleware = require('./middleware/adminAuth');

app.use('/api/users', require('./routes/user/userRoutes'));
app.use('/api/admin', require('./routes/admin/adminRoutes'));
```

### Step 4: Update Tests & Documentation

- Replace `/api/auth/` with `/api/users/` in all test files
- Update API documentation to include new admin endpoints
- Update postman collection with new endpoints

### Step 5: Environment Variables

**Old:**
```env
JWT_SECRET=...
```

**New:**
```env
JWT_SECRET=...           # User token secret
JWT_ADMIN_SECRET=...     # Admin token secret
ADMIN_REGISTER_SECRET=...# Admin registration protection
```

## Response Format Changes

### Old Format
```json
{
  "id": 1,
  "email": "user@example.com",
  "token": "..."
}
```

### New Format
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": 1,
      "email": "user@example.com",
      "name": "User Name"
    },
    "token": "..."
  }
}
```

## Breaking Changes

⚠️ **Important:** These changes WILL break existing clients!

1. **Response structure changed** - Now includes `success`, `message`, `data` wrapper
2. **Endpoint paths changed** - `/api/auth/` → `/api/users/` or `/api/admin/`
3. **JWT secrets split** - User and admin use different secrets
4. **Token role claim added** - Tokens now include `role: 'user'` or `role: 'admin'`

## Rollback Plan

If you need to revert:

1. Keep old files:
   - `routes/authRoutes.js` (unchanged)
   - `controllers/authController.js` (unchanged)
   - `middleware/authMiddleware.js` (unchanged)

2. Update `server.js` to use old routes:
   ```javascript
   const authRoutes = require('./routes/authRoutes');
   app.use('/api/auth', authRoutes);
   ```

3. Remove new files:
   - `routes/user/`
   - `routes/admin/`
   - `middleware/userAuth.js`
   - `middleware/adminAuth.js`
   - `utils/`

## Testing Checklist

After migration:

- [ ] User registration works
- [ ] User login works
- [ ] User can access protected routes with token
- [ ] User token rejected on admin routes
- [ ] Admin registration works
- [ ] Admin login works
- [ ] Admin can access admin routes
- [ ] Admin can get all users
- [ ] Admin can update user
- [ ] Admin can delete user
- [ ] Admin token rejected on user routes
- [ ] Expired tokens are rejected
- [ ] Invalid tokens are rejected
- [ ] 404 for unknown endpoints

## Support

For issues:
1. Check `SETUP.md` for detailed setup instructions
2. Check `ARCHITECTURE.md` for endpoint documentation
3. Review the curl examples in `SETUP.md`
