# Express-Validator Quick Reference

## 🎯 At a Glance

### User Authentication Routes
```javascript
// Register with validation
POST /api/users/auth/register
[userRegistrationValidation(), handleValidationErrors]

// Login with validation
POST /api/users/auth/login
[userLoginValidation(), handleValidationErrors]

// Update profile with validation
PUT /api/users/profile
[userAuthMiddleware, userProfileUpdateValidation(), handleValidationErrors]
```

### Admin Authentication Routes
```javascript
// Register with validation
POST /api/admin/auth/register
[adminRegistrationValidation(), handleValidationErrors]

// Login with validation
POST /api/admin/auth/login
[adminLoginValidation(), handleValidationErrors]

// Change password with validation
POST /api/admin/change-password
[adminAuthMiddleware, adminPasswordChangeValidation(), handleValidationErrors]
```

---

## 📋 Validation Rules Cheat Sheet

### User Registration
| Field | Rules |
|-------|-------|
| email | isEmail, normalizeEmail, unique |
| password | min 8, letters + numbers + special char |
| confirmPassword | matches password |
| firstName | 2-50 chars, letters/spaces/hyphens/apostrophes |
| lastName | 2-50 chars, letters/spaces/hyphens/apostrophes |
| phone | mobile phone format (optional) |

### Admin Registration  
| Field | Rules |
|-------|-------|
| email | isEmail, unique in admin DB |
| password | min 10, UPPERCASE + lowercase + number + special |
| confirmPassword | matches password |
| firstName | 2-50 chars |
| lastName | 2-50 chars |
| adminCode | must equal ADMIN_REGISTRATION_CODE |

### Login (User & Admin)
| Field | Rules |
|-------|-------|
| email | isEmail, required |
| password | min 6, required |

---

## 🔧 How to Use

### In Routes
```javascript
const { userLoginValidation, handleValidationErrors } = require('./middleware/authValidators');

router.post('/auth/login',
  userLoginValidation(),        // Apply rules
  handleValidationErrors,       // Check errors
  controller.login              // Process if valid
);
```

### Custom Validation
```javascript
const { body } = require('express-validator');

body('field')
  .trim()
  .notEmpty()
  .withMessage('Field required')
  .custom(async (val) => {
    // Custom logic
    if (bad) throw new Error('Invalid');
  })
```

---

## 📤 Validation Error Response

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email format",
      "value": "bad-email",
      "location": "body"
    }
  ]
}
```

---

## 📂 Files

| File | Purpose |
|------|---------|
| `middleware/authValidators.js` | All validators |
| `routes/user/userRoutes.js` | User endpoints with validators |
| `routes/admin/adminRoutes.js` | Admin endpoints with validators |
| `AUTHENTICATION_VALIDATION_GUIDE.md` | Complete guide |
| `TEST_AUTHENTICATION_VALIDATORS.js` | Test suite |

---

## ⚡ Common Patterns

### Password Validation
```javascript
// User: Min 8, letters + numbers + special
body('password')
  .isLength({ min: 8 })
  .matches(/^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&])/)

// Admin: Min 10, uppercase + lowercase + numbers + special
body('password')
  .isLength({ min: 10 })
  .matches(/^(?=.*[A-Z])/)
  .matches(/^(?=.*[a-z])/)
  .matches(/^(?=.*\d)/)
  .matches(/^(?=.*[@$!%*?&])/)
```

### Name Validation
```javascript
body('firstName')
  .trim()
  .isLength({ min: 2, max: 50 })
  .matches(/^[a-zA-Z\s'-]+$/)
  .withMessage('Letters, spaces, hyphens, apostrophes only')
```

### Email Validation
```javascript
body('email')
  .trim()
  .isEmail()
  .normalizeEmail()
  .custom(async (email) => {
    const user = await User.findOne({ where: { email } });
    if (user) throw new Error('Already registered');
  })
```

---

## 🧪 Quick Test with cURL

### User Registration
```bash
curl -X POST http://localhost:5001/api/users/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "Pass@123",
    "confirmPassword": "Pass@123",
    "firstName": "John",
    "lastName": "Doe"
  }'
```

### Admin Login
```bash
curl -X POST http://localhost:5001/api/admin/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "AdminPass@123"
  }'
```

### Test Invalid Input
```bash
# This should fail - weak password
curl -X POST http://localhost:5001/api/users/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "weak"
  }'
# Returns: 400 with validation errors
```

---

## 📚 All Available Validators

```javascript
// User
userRegistrationValidation()
userLoginValidation()
userProfileUpdateValidation()

// Admin
adminRegistrationValidation()
adminLoginValidation()
adminPasswordChangeValidation()

// Common
handleValidationErrors
refreshTokenValidation()
emailVerificationValidation()
passwordResetRequestValidation()
passwordResetValidation()
```

---

## 🔐 Validation Chains

### Email Validation Chain
```
trim → isEmail → normalizeEmail → custom(unique check)
```

### Password Validation Chain
```
isLength(min) → matches(letters+numbers+special) → custom(password != old)
```

### Name Validation Chain
```
trim → notEmpty → isLength(min/max) → matches(valid chars)
```

---

## 💡 Pro Tips

1. **Always trim input** - Prevents whitespace issues
2. **Normalize emails** - Handles case sensitivity
3. **Chain multiple regex** - One per constraint
4. **Use withMessage** - Clear error messages
5. **Custom validations** - For complex logic

---

## ❓ FAQ

**Q: Where do I add new validators?**
A: `middleware/authValidators.js` - export them in module.exports

**Q: How do I test validators?**
A: Run `node TEST_AUTHENTICATION_VALIDATORS.js`

**Q: What if I need async validation?**
A: Use `.custom(async (value) => { ... })`

**Q: Do controllers see validation errors?**
A: No, `handleValidationErrors` stops execution

**Q: Can I skip validation?**
A: You shouldn't - omit middleware only for public endpoints

