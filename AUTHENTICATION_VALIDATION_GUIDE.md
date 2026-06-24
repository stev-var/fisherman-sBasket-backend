# Authentication & Validation Guide - Express Validator

## Overview

This guide explains how to use **express-validator** for validating user and admin authentication requests in the Fisherman's Basket backend.

---

## Table of Contents

1. [Quick Start](#quick-start)
2. [User Authentication](#user-authentication)
3. [Admin Authentication](#admin-authentication)
4. [Available Validators](#available-validators)
5. [Error Response Format](#error-response-format)
6. [Implementation Examples](#implementation-examples)
7. [Best Practices](#best-practices)

---

## Quick Start

### Installation

Express-validator is already installed:

```bash
npm list express-validator
# express-validator@7.3.2
```

### Basic Usage Pattern

```javascript
// In routes
const { userLoginValidation, handleValidationErrors } = require('../../middleware/authValidators');

router.post('/auth/login', 
  userLoginValidation(),        // Apply validation rules
  handleValidationErrors,       // Check for validation errors
  controller.login              // If validation passes, proceed
);
```

---

## User Authentication

### User Registration

**Endpoint:** `POST /api/users/auth/register`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass@123",
  "confirmPassword": "SecurePass@123",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+1234567890"
}
```

**Validation Rules:**
- **email**: Valid email format, not already registered
- **password**: Min 8 chars, letters + numbers + special char (@$!%*?&)
- **confirmPassword**: Must match password
- **firstName**: 2-50 chars, letters/spaces/hyphens/apostrophes only
- **lastName**: 2-50 chars, letters/spaces/hyphens/apostrophes only
- **phone**: Valid mobile number (optional)

**Usage in Route:**
```javascript
router.post('/auth/register',
  userRegistrationValidation(),
  handleValidationErrors,
  userController.register
);
```

### User Login

**Endpoint:** `POST /api/users/auth/login`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass@123"
}
```

**Validation Rules:**
- **email**: Valid email format required
- **password**: Min 6 characters required

**Usage in Route:**
```javascript
router.post('/auth/login',
  userLoginValidation(),
  handleValidationErrors,
  userController.login
);
```

### Update User Profile

**Endpoint:** `PUT /api/users/profile` (Protected)

**Request Body:**
```json
{
  "firstName": "Johnny",
  "lastName": "Doe-Smith",
  "phone": "+1234567890"
}
```

**Validation Rules:**
- **firstName**: 2-50 chars (optional)
- **lastName**: 2-50 chars (optional)
- **phone**: Valid mobile number (optional)

**Usage in Route:**
```javascript
router.put('/profile',
  userAuthMiddleware,
  userProfileUpdateValidation(),
  handleValidationErrors,
  userController.updateProfile
);
```

---

## Admin Authentication

### Admin Registration

**Endpoint:** `POST /api/admin/auth/register`

**Request Body:**
```json
{
  "email": "admin@fishermanbasket.com",
  "password": "AdminSecure@Pass123",
  "confirmPassword": "AdminSecure@Pass123",
  "firstName": "Jane",
  "lastName": "Smith",
  "adminCode": "ADMIN_SECRET_2024"
}
```

**Validation Rules:**
- **email**: Valid email, not already registered as admin
- **password**: Min 10 chars, uppercase + lowercase + number + special char
- **confirmPassword**: Must match password
- **firstName**: 2-50 chars required
- **lastName**: 2-50 chars required
- **adminCode**: Must match `ADMIN_REGISTRATION_CODE` env variable

**Usage in Route:**
```javascript
router.post('/auth/register',
  adminRegistrationValidation(),
  handleValidationErrors,
  adminController.registerAdmin
);
```

### Admin Login

**Endpoint:** `POST /api/admin/auth/login`

**Request Body:**
```json
{
  "email": "admin@fishermanbasket.com",
  "password": "AdminSecure@Pass123"
}
```

**Validation Rules:**
- **email**: Valid email format required
- **password**: Min 6 characters required

**Usage in Route:**
```javascript
router.post('/auth/login',
  adminLoginValidation(),
  handleValidationErrors,
  adminController.loginAdmin
);
```

### Admin Change Password

**Endpoint:** `POST /api/admin/change-password` (Protected)

**Request Body:**
```json
{
  "oldPassword": "AdminSecure@Pass123",
  "newPassword": "NewAdminPass@456",
  "confirmPassword": "NewAdminPass@456"
}
```

**Validation Rules:**
- **oldPassword**: Current password required
- **newPassword**: Min 10 chars, uppercase + lowercase + number + special char, must differ from oldPassword
- **confirmPassword**: Must match newPassword

**Usage in Route:**
```javascript
router.post('/change-password',
  adminAuthMiddleware,
  adminPasswordChangeValidation(),
  handleValidationErrors,
  adminController.changeAdminPassword
);
```

---

## Available Validators

### User Validators

```javascript
const {
  userRegistrationValidation,     // Validates user registration data
  userLoginValidation,            // Validates user login credentials
  userProfileUpdateValidation,    // Validates profile updates
  
  // Common validators
  handleValidationErrors,         // Middleware to check and respond with errors
  refreshTokenValidation,         // Validates refresh token
  emailVerificationValidation,    // Validates email verification code
  passwordResetRequestValidation, // Validates password reset request
  passwordResetValidation,        // Validates password reset with token
} = require('../../middleware/authValidators');
```

### Admin Validators

```javascript
const {
  adminRegistrationValidation,      // Validates admin registration
  adminLoginValidation,             // Validates admin login
  adminPasswordChangeValidation,    // Validates password change
} = require('../../middleware/authValidators');
```

---

## Error Response Format

### Validation Error Response

**Status:** `400 Bad Request`

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email format",
      "value": "invalid-email",
      "location": "body"
    },
    {
      "field": "password",
      "message": "Password must be at least 8 characters long",
      "value": "pass123",
      "location": "body"
    }
  ]
}
```

### Successful Response Example

After validation passes and controller processes:

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": 1,
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe"
    }
  }
}
```

---

## Implementation Examples

### Example 1: User Registration Controller

```javascript
const { validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const User = require('../../models/User');
const jwt = require('jsonwebtoken');

const register = async (req, res) => {
  try {
    // Validation errors already checked by handleValidationErrors middleware
    const { email, password, firstName, lastName, phone } = req.body;

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await User.create({
      email,
      password: hashedPassword,
      firstName,
      lastName,
      phone: phone || null,
    });

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: 'user' },
      process.env.JWT_SECRET || 'FISHERMANS_DEFAULT_SECRET_KEY',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Registration failed',
      error: error.message,
    });
  }
};

module.exports = { register };
```

### Example 2: Admin Login Controller

```javascript
const adminLogin = async (req, res) => {
  try {
    // Validation already done by middleware
    const { email, password } = req.body;

    const Admin = require('../../models/Admin');
    const admin = await Admin.findOne({ where: { email } });

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const validPassword = await bcrypt.compare(password, admin.password);
    if (!validPassword) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const token = jwt.sign(
      { id: admin.id, email: admin.email, role: 'admin' },
      process.env.JWT_ADMIN_SECRET || 'FISHERMANS_ADMIN_SECRET_KEY',
      { expiresIn: '24h' }
    );

    res.json({
      success: true,
      message: 'Admin login successful',
      data: {
        token,
        admin: {
          id: admin.id,
          email: admin.email,
          firstName: admin.firstName,
          lastName: admin.lastName,
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Login failed',
      error: error.message,
    });
  }
};

module.exports = { adminLogin };
```

### Example 3: Custom Validation Route

```javascript
const express = require('express');
const { body } = require('express-validator');
const { handleValidationErrors } = require('../middleware/authValidators');

const router = express.Router();

// Custom validation for specific use case
router.post('/custom-endpoint',
  [
    body('customField')
      .trim()
      .notEmpty()
      .withMessage('Custom field is required')
      .matches(/^[A-Z0-9]{3,}$/)
      .withMessage('Custom field must start with uppercase and contain numbers'),
  ],
  handleValidationErrors,
  (req, res) => {
    // Process validated data
    res.json({ success: true, data: req.body });
  }
);

module.exports = router;
```

---

## Best Practices

### 1. **Always Use Validation Middleware**

✅ **Good:**
```javascript
router.post('/auth/login',
  userLoginValidation(),        // Always validate
  handleValidationErrors,       // Always check errors
  controller.login
);
```

❌ **Bad:**
```javascript
router.post('/auth/login', controller.login);  // No validation!
```

### 2. **Chain Validations Properly**

✅ **Good:**
```javascript
body('email')
  .trim()
  .isEmail()
  .withMessage('Invalid email')
  .normalizeEmail()
```

### 3. **Provide Clear Error Messages**

✅ **Good:**
```javascript
body('password')
  .matches(/^(?=.*[A-Z])/)
  .withMessage('Password must contain uppercase letter')
```

### 4. **Use Custom Validations for Complex Rules**

✅ **Good:**
```javascript
body('password')
  .custom((value, { req }) => {
    if (value === req.body.oldPassword) {
      throw new Error('New password must be different');
    }
    return true;
  })
```

### 5. **Validate at Route Level**

✅ **Good:**
```javascript
// Define validators in routes
router.post('/endpoint',
  myValidation(),
  handleValidationErrors,
  controller
);
```

### 6. **Never Skip Validation**

❌ **Bad:**
```javascript
// Relying only on controller validation
const register = async (req, res) => {
  if (!req.body.email) {  // Too late!
    ...
  }
}
```

### 7. **Environment-based Configuration**

```javascript
// Use env variables for sensitive validation rules
body('adminCode')
  .equals(process.env.ADMIN_REGISTRATION_CODE)
  .withMessage('Invalid admin code')
```

---

## Testing Validation

### Using cURL

```bash
# Test user registration validation
curl -X POST http://localhost:5001/api/users/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "invalid-email",
    "password": "weak",
    "firstName": "J"
  }'

# Expected: 400 Bad Request with validation errors
```

### Using Postman

1. Create new POST request to endpoint
2. Set headers: `Content-Type: application/json`
3. Send body with intentionally invalid data
4. Observe validation error responses

---

## Extending Validators

Add new validators by updating `middleware/authValidators.js`:

```javascript
const myCustomValidation = () => {
  return [
    body('customField')
      .trim()
      .notEmpty()
      .withMessage('Field is required')
      .custom(async (value) => {
        // Custom async validation
        const exists = await MyModel.findOne({ where: { value } });
        if (exists) throw new Error('Already exists');
      }),
  ];
};

module.exports = {
  // ... existing exports
  myCustomValidation,
};
```

---

## Troubleshooting

### Validation Not Working?

1. **Check imports:** Ensure you're importing from correct path
2. **Check middleware order:** Validators must come before `handleValidationErrors`
3. **Check route definition:** Validators are middleware, not decorators

### Custom Validation Not Triggering?

```javascript
// Make sure to call custom() and await async operations
.custom(async (value, { req }) => {
  const result = await checkSomething(value);
  if (!result) throw new Error('Invalid');
})
```

### Error Messages Not Showing?

```javascript
// Always add .withMessage() after validation rules
.isEmail()
.withMessage('Email required')  // Don't forget this!
```

---

## API Reference

| Validator | Usage | Example |
|-----------|-------|---------|
| `trim()` | Remove whitespace | `.trim()` |
| `isEmail()` | Validate email format | `.isEmail()` |
| `isLength()` | Check string length | `.isLength({ min: 8 })` |
| `matches()` | Validate regex pattern | `.matches(/[A-Z]/)` |
| `notEmpty()` | Ensure not empty | `.notEmpty()` |
| `custom()` | Custom validation | `.custom(async (val) => {...})` |
| `normalizeEmail()` | Normalize email | `.normalizeEmail()` |
| `isMobilePhone()` | Validate phone | `.isMobilePhone()` |

---

## Support

For issues or questions:
1. Check the Implementation Examples section
2. Review the middleware/authValidators.js file
3. Check route definitions in routes/ folder
4. Review controller implementations

