const express = require("express");
const router = express.Router();
const validateRequest = require("../middleware/validateMiddleware");
const {
  userValidationRules,
  loginValidationRules,
  productValidationRules,
  idValidationRule,
  paginationValidationRules,
} = require("../middleware/validators");

/**
 * EXAMPLE ROUTES showing how to use validation middleware
 * Replace these with your actual controller logic
 */

// Example: Register user
// Usage: POST /api/users/register
// Body: { email, password, firstName, lastName }
router.post(
  "/register",
  userValidationRules(), // Apply validation rules
  validateRequest, // Check for validation errors (middleware)
  (req, res) => {
    // Your controller logic here
    // At this point, data is already validated
    res.json({ message: "User registered successfully", data: req.body });
  }
);

// Example: Login user
// Usage: POST /api/users/login
// Body: { email, password }
router.post(
  "/login",
  loginValidationRules(), // Apply validation rules
  validateRequest, // Check for validation errors (middleware)
  (req, res) => {
    // Your controller logic here
    res.json({ message: "Login successful" });
  }
);

// Example: Create product
// Usage: POST /api/products
// Body: { name, description, price, quantity }
router.post(
  "/",
  productValidationRules(), // Apply validation rules
  validateRequest, // Check for validation errors (middleware)
  (req, res) => {
    // Your controller logic here
    res.json({ message: "Product created successfully", data: req.body });
  }
);

// Example: Get user by ID
// Usage: GET /api/users/1
// Params: { id }
router.get(
  "/:id",
  idValidationRule(), // Apply validation rules
  validateRequest, // Check for validation errors (middleware)
  (req, res) => {
    // Your controller logic here
    res.json({ message: "User retrieved", id: req.params.id });
  }
);

// Example: Get all users with pagination
// Usage: GET /api/users?page=1&limit=10
// Query: { page, limit }
router.get(
  "/",
  paginationValidationRules(), // Apply validation rules
  validateRequest, // Check for validation errors (middleware)
  (req, res) => {
    // Your controller logic here
    res.json({
      message: "Users retrieved",
      page: req.query.page,
      limit: req.query.limit,
    });
  }
);

module.exports = router;
