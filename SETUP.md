# Backend Setup Guide

## Project Structure Summary

Your backend is now organized with **separate authentication** for **Users** and **Admins**, while sharing common utilities.

### Key Directories

```
routes/
├── user/          → User registration, login, profile
├── admin/         → Admin management, user management
└── cartRoutes.js  → Shared cart functionality

controllers/
├── user/          → User business logic
├── admin/         → Admin business logic
└── cartController.js → Shared logic

middleware/
├── userAuth.js    → User JWT validation
├── adminAuth.js   → Admin JWT validation
└── authMiddleware.js → Legacy (can be deprecated)

utils/
├── jwtHelper.js   → Token generation & verification
└── responseHandler.js → Consistent response formatting
```

## Setup Steps

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
File: `.env` (already configured)

```
PORT=5001
JWT_SECRET=super_secret_fisherman_key_2026
JWT_ADMIN_SECRET=super_secret_admin_key_2026
ADMIN_REGISTER_SECRET=admin_registration_secret_key_2026
JWT_EXPIRES_IN=7d
DB_FILE=database.sqlite
```

**Important:** Update these secrets in production!

### 3. Run the Server
```bash
npm start
```

Expected output:
```
Database synced successfully.
Server is running on port 5001
User API: http://localhost:5001/api/users
Admin API: http://localhost:5001/api/admin
Health Check: http://localhost:5001/health
```

## User Registration & Login

### Register a User
```bash
curl -X POST http://localhost:5001/api/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "name": "John Doe"
  }'
```

Response:
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": 1,
      "email": "user@example.com",
      "name": "John Doe"
    },
    "token": "eyJhbGc..."
  }
}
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

### Access Protected User Routes
Use the token from login/register response:

```bash
curl -X GET http://localhost:5001/api/users/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Admin Registration & Login

### Register Admin (First Time)
```bash
curl -X POST http://localhost:5001/api/admin/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "adminpass123",
    "name": "Admin User",
    "adminSecret": "admin_registration_secret_key_2026"
  }'
```

**Note:** After first admin, change `ADMIN_REGISTER_SECRET` in `.env` for security.

### Login Admin
```bash
curl -X POST http://localhost:5001/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "adminpass123"
  }'
```

### Admin User Management
Using admin token from login:

```bash
# Get all users
curl -X GET http://localhost:5001/api/admin/users \
  -H "Authorization: Bearer ADMIN_TOKEN"

# Get specific user
curl -X GET http://localhost:5001/api/admin/users/1 \
  -H "Authorization: Bearer ADMIN_TOKEN"

# Update user
curl -X PUT http://localhost:5001/api/admin/users/1 \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name": "Updated Name", "status": "active"}'

# Delete user
curl -X DELETE http://localhost:5001/api/admin/users/1 \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

## API Response Format

All endpoints follow consistent response format:

### Success Response (200, 201)
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { /* actual data */ }
}
```

### Error Response (400, 401, 403, 404, 500)
```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error message"
}
```

## User vs Admin Authentication

| Feature | User | Admin |
|---------|------|-------|
| JWT Secret | `JWT_SECRET` | `JWT_ADMIN_SECRET` |
| Middleware | `userAuth.js` | `adminAuth.js` |
| Role in Token | `role: 'user'` | `role: 'admin'` |
| Routes | `/api/users/*` | `/api/admin/*` |
| Access Control | User data only | Full database access |

## Common Issues & Solutions

### Issue: "Module not found"
**Solution:** Run `npm install` to ensure all dependencies are installed

### Issue: "Database is locked"
**Solution:** Delete `database.sqlite` and restart server to recreate

### Issue: "Invalid or expired token"
**Solution:** Generate a new token by logging in again

### Issue: "Admin privileges required"
**Solution:** Ensure you're using admin token for admin routes, not user token

## Development Tips

### Use Nodemon for Auto-Restart
```bash
npm install -D nodemon
npm run dev
```

### Test with Postman
1. Create POST request to `/api/users/register`
2. Copy token from response
3. Create GET request to `/api/users/profile`
4. Set Authorization header: `Bearer <token>`
5. Send request

### Database
- SQLite file: `database.sqlite`
- To reset: Delete file and restart server
- Models sync automatically on startup

## Deployment Checklist

- [ ] Update `JWT_SECRET` with strong random string
- [ ] Update `JWT_ADMIN_SECRET` with strong random string
- [ ] Update `ADMIN_REGISTER_SECRET` with strong random string
- [ ] Set `NODE_ENV=production`
- [ ] Disable request logging in production (remove console.log middleware)
- [ ] Set database file to persistent storage location
- [ ] Configure CORS properly for production domains
- [ ] Add rate limiting middleware
- [ ] Add request validation (joi, yup)
- [ ] Add error logging service

## Next Steps

1. ✅ Separate user/admin authentication
2. ✅ Implement common utilities
3. ⬜ Add request validation (joi/yup)
4. ⬜ Add rate limiting
5. ⬜ Add audit logging
6. ⬜ Add 2FA for admins
7. ⬜ Add refresh tokens
8. ⬜ Add Swagger documentation
