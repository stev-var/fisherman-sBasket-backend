const { body, param, query } = require("express-validator");

/**
 * Common validation rules for different fields
 * Use these rules to validate request data across your routes
 */

// User validation rules
const userValidationRules = () => {
  return [
    body("email").trim().isEmail().withMessage("Valid email is required"),
    body("password")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters long"),
    body("firstName")
      .trim()
      .notEmpty()
      .withMessage("First name is required")
      .isLength({ min: 2 })
      .withMessage("First name must be at least 2 characters"),
    body("lastName")
      .trim()
      .notEmpty()
      .withMessage("Last name is required")
      .isLength({ min: 2 })
      .withMessage("Last name must be at least 2 characters"),
  ];
};

// Login validation rules
const loginValidationRules = () => {
  return [
    body("email").trim().isEmail().withMessage("Valid email is required"),
    body("password").notEmpty().withMessage("Password is required"),
  ];
};

// ID validation rule (for params)
const idValidationRule = () => {
  return [param("id").isInt({ min: 1 }).withMessage("Valid ID is required")];
};

// Pagination validation rules (for query)
const paginationValidationRules = () => {
  return [
    query("page")
      .optional()
      .isInt({ min: 1 })
      .withMessage("Page must be a positive integer"),
    query("limit")
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage("Limit must be between 1 and 100"),
  ];
};

// Product validation rules
const productValidationRules = () => {
  return [
    body("name")
      .trim()
      .notEmpty()
      .withMessage("Product name is required")
      .isLength({ min: 3 })
      .withMessage("Product name must be at least 3 characters"),
    body("description")
      .trim()
      .notEmpty()
      .withMessage("Product description is required"),
    body("price")
      .isFloat({ min: 0 })
      .withMessage("Price must be a valid positive number"),
    body("quantity")
      .isInt({ min: 0 })
      .withMessage("Quantity must be a non-negative integer"),
  ];
};

// Custom validation for specific scenarios
const customEmailValidation = () => {
  return [
    body("email")
      .trim()
      .isEmail()
      .withMessage("Valid email is required")
      .normalizeEmail(),
  ];
};

const customPasswordValidation = () => {
  return [
    body("password")
      .isLength({ min: 8 })
      .withMessage("Password must be at least 8 characters")
      .matches(/^(?=.*[A-Za-z])(?=.*\d)/)
      .withMessage("Password must contain letters and numbers"),
  ];
};

module.exports = {
  userValidationRules,
  loginValidationRules,
  idValidationRule,
  paginationValidationRules,
  productValidationRules,
  customEmailValidation,
  customPasswordValidation,
};
