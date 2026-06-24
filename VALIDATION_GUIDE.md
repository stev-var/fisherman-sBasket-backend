# Express-Validator Setup Guide

This guide explains how to use the validation middleware and validation rules in your Express application.

## Files Created

1. **middleware/validateMiddleware.js** - Common validation middleware that checks for validation errors
2. **middleware/validators.js** - Predefined validation rules for common fields
3. **routes/exampleRoutes.js** - Example routes showing implementation

## How It Works

### 1. Validation Middleware (`validateMiddleware.js`)

This middleware checks if there are any validation errors from express-validator:

- If errors exist → Returns 400 with error details
- If no errors → Proceeds to next middleware/route handler

```javascript
const validateRequest = require("../middleware/validateMiddleware");
```

### 2. Validation Rules (`validators.js`)

Predefined validation rules for common scenarios:

- `userValidationRules()` - For user registration
- `loginValidationRules()` - For user login
- `productValidationRules()` - For product operations
- `idValidationRule()` - For URL parameters
- `paginationValidationRules()` - For query parameters

## Usage Pattern

```javascript
const express = require("express");
const router = express.Router();
const validateRequest = require("../middleware/validateMiddleware");
const { userValidationRules } = require("../middleware/validators");

// Pattern: VALIDATION RULES → VALIDATION MIDDLEWARE → ROUTE HANDLER
router.post(
  "/register",
  userValidationRules(), // Step 1: Apply validation rules
  validateRequest, // Step 2: Check for errors (middleware)
  (req, res) => {
    // Step 3: Route handler
    // Your logic here - data is validated
    res.json({ success: true });
  }
);
```

## Example 1: Register User

```javascript
router.post(
  "/register",
  userValidationRules(),
  validateRequest,
  async (req, res) => {
    try {
      const { email, password, firstName, lastName } = req.body;
      // Create user in database
      res.json({ success: true, message: "User registered" });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }
);
```

**Request:**

```json
POST /api/users/register
{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Success Response (200):**

```json
{
  "success": true,
  "message": "User registered"
}
```

**Error Response (400):**

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Valid email is required",
      "value": "invalid-email"
    }
  ]
}
```

## Example 2: Login User

```javascript
router.post(
  "/login",
  loginValidationRules(),
  validateRequest,
  async (req, res) => {
    const { email, password } = req.body;
    // Authenticate user
    res.json({ success: true, token: "jwt_token" });
  }
);
```

## Example 3: Create Product

```javascript
router.post(
  "/products",
  productValidationRules(),
  validateRequest,
  async (req, res) => {
    const { name, description, price, quantity } = req.body;
    // Create product
    res.json({ success: true, data: { ...req.body } });
  }
);
```

## Example 4: Get User by ID

```javascript
router.get(
  "/users/:id",
  idValidationRule(),
  validateRequest,
  async (req, res) => {
    const { id } = req.params;
    // Get user from database
    res.json({ success: true, user: {} });
  }
);
```

## Example 5: Get All Products with Pagination

```javascript
router.get(
  "/products",
  paginationValidationRules(),
  validateRequest,
  async (req, res) => {
    const page = req.query.page || 1;
    const limit = req.query.limit || 10;
    // Fetch products with pagination
    res.json({ success: true, products: [] });
  }
);
```

## Creating Custom Validation Rules

Add new validation rules to `validators.js`:

```javascript
const updateProductValidationRules = () => {
  return [
    body("name")
      .optional()
      .trim()
      .isLength({ min: 3 })
      .withMessage("Product name must be at least 3 characters"),
    body("price")
      .optional()
      .isFloat({ min: 0 })
      .withMessage("Price must be a valid positive number"),
  ];
};
```

Then use it in routes:

```javascript
router.put(
  "/products/:id",
  idValidationRule(),
  updateProductValidationRules(),
  validateRequest,
  (req, res) => {
    // Update product
  }
);
```

## Common Validation Methods

- `.notEmpty()` - Field is required
- `.isEmail()` - Must be valid email
- `.isLength({ min, max })` - String length validation
- `.isInt()` - Must be integer
- `.isFloat()` - Must be float/number
- `.matches(regex)` - Pattern matching
- `.trim()` - Remove whitespace
- `.normalizeEmail()` - Normalize email format
- `.optional()` - Field is optional (won't validate if not provided)
- `.withMessage()` - Custom error message

## Tips

1. **Always add validation middleware after rules** - The order matters!
2. **Use `.optional()` for non-required fields** - Prevents unnecessary validation errors
3. **Combine multiple validations** - Chain multiple checks on same field
4. **Use `.trim()` on strings** - Removes leading/trailing whitespace
5. **Create reusable rule functions** - Easy to apply across routes

## Setup Summary

1. ✅ Install express-validator: `npm install express-validator`
2. ✅ Copy validation files to your project
3. ✅ Import and use in your routes
4. ✅ Validation happens automatically before your route handler
