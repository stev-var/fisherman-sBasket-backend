const { body, validationResult } = require("express-validator");
const bcrypt = require("bcryptjs");

/**
 * ============================================================
 * AUTHENTICATION VALIDATORS - EXPRESS VALIDATOR RULES
 * ============================================================
 * Comprehensive validation rules for User and Admin authentication
 * These rules validate input data before reaching controllers
 */

// ============================================================
// USER AUTHENTICATION VALIDATORS
// ============================================================

/**
 * User Registration Validation Rules
 * Validates: email, password, name, phone
 */
const userRegistrationValidation = () => {
  return [
    body("email")
      .trim()
      .isEmail()
      .withMessage("Invalid email format")
      .normalizeEmail()
      .custom(async (email) => {
        const User = require("../models/User");
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
          throw new Error("Email already registered");
        }
      }),

    body("password")
      .isLength({ min: 8 })
      .withMessage("Password must be at least 8 characters long")
      .matches(/^(?=.*[A-Za-z])(?=.*\d)/)
      .withMessage("Password must contain both letters and numbers")
      .matches(/^(?=.*[@$!%*?&])/)
      .withMessage(
        "Password must contain at least one special character (@$!%*?&)"
      ),

    body("confirmPassword").custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error("Passwords do not match");
      }
      return true;
    }),

    body("name")
      .trim()
      .notEmpty()
      .withMessage("Name is required")
      .isLength({ min: 2 })
      .withMessage("Name must be at least 2 characters long")
      .isLength({ max: 100 })
      .withMessage("Name must not exceed 100 characters"),

    body("phone")
      .optional()
      .trim()
      .isMobilePhone()
      .withMessage("Invalid phone number format"),
  ];
};

/**
 * User Login Validation Rules
 * Validates: email, password
 */
const userLoginValidation = () => {
  return [
    body("email")
      .trim()
      .isEmail()
      .withMessage("Valid email is required")
      .normalizeEmail(),

    body("password")
      .notEmpty()
      .withMessage("Password is required")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters"),
  ];
};

/**
 * Update User Profile Validation Rules
 * Validates: firstName, lastName, phone
 */
const userProfileUpdateValidation = () => {
  return [
    body("firstName")
      .optional()
      .trim()
      .isLength({ min: 2 })
      .withMessage("First name must be at least 2 characters")
      .isLength({ max: 50 })
      .withMessage("First name must not exceed 50 characters")
      .matches(/^[a-zA-Z\s'-]+$/)
      .withMessage(
        "First name can only contain letters, spaces, hyphens, and apostrophes"
      ),

    body("lastName")
      .optional()
      .trim()
      .isLength({ min: 2 })
      .withMessage("Last name must be at least 2 characters")
      .isLength({ max: 50 })
      .withMessage("Last name must not exceed 50 characters")
      .matches(/^[a-zA-Z\s'-]+$/)
      .withMessage(
        "Last name can only contain letters, spaces, hyphens, and apostrophes"
      ),

    body("phone")
      .optional()
      .trim()
      .isMobilePhone()
      .withMessage("Invalid phone number format"),
  ];
};

// ============================================================
// ADMIN AUTHENTICATION VALIDATORS
// ============================================================

/**
 * Admin Registration Validation Rules
 * Validates: email, password, name, adminSecret
 */
const adminRegistrationValidation = () => {
  return [
    body("email")
      .trim()
      .isEmail()
      .withMessage("Invalid email format")
      .normalizeEmail()
      .custom(async (email) => {
        const User = require("../models/User");
        const existingAdmin = await User.findOne({
          where: { email, isAdmin: true },
        });
        if (existingAdmin) {
          throw new Error("Admin email already registered");
        }
      }),

    body("password")
      .isLength({ min: 10 })
      .withMessage("Admin password must be at least 10 characters long")
      .matches(/^(?=.*[A-Z])/)
      .withMessage("Password must contain at least one uppercase letter")
      .matches(/^(?=.*[a-z])/)
      .withMessage("Password must contain at least one lowercase letter")
      .matches(/^(?=.*\d)/)
      .withMessage("Password must contain at least one number")
      .matches(/^(?=.*[@$!%*?&])/)
      .withMessage("Password must contain at least one special character"),

    body("confirmPassword").custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error("Passwords do not match");
      }
      return true;
    }),

    body("name")
      .trim()
      .notEmpty()
      .withMessage("Name is required")
      .isLength({ min: 2 })
      .withMessage("Name must be at least 2 characters")
      .isLength({ max: 100 })
      .withMessage("Name must not exceed 100 characters"),

    body("adminSecret")
      .trim()
      .notEmpty()
      .withMessage("Admin secret is required")
      .equals(
        process.env.ADMIN_REGISTER_SECRET ||
          "admin_registration_secret_key_2026"
      )
      .withMessage("Invalid admin secret"),
  ];
};

/**
 * Admin Login Validation Rules
 * Validates: email, password
 */
const adminLoginValidation = () => {
  return [
    body("email")
      .trim()
      .isEmail()
      .withMessage("Valid email is required")
      .normalizeEmail(),

    body("password")
      .notEmpty()
      .withMessage("Password is required")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters"),
  ];
};

/**
 * Admin Password Change Validation Rules
 * Validates: oldPassword, newPassword, confirmPassword
 */
const adminPasswordChangeValidation = () => {
  return [
    body("oldPassword").notEmpty().withMessage("Old password is required"),

    body("newPassword")
      .isLength({ min: 10 })
      .withMessage("New password must be at least 10 characters")
      .matches(/^(?=.*[A-Z])/)
      .withMessage("Password must contain at least one uppercase letter")
      .matches(/^(?=.*[a-z])/)
      .withMessage("Password must contain at least one lowercase letter")
      .matches(/^(?=.*\d)/)
      .withMessage("Password must contain at least one number")
      .matches(/^(?=.*[@$!%*?&])/)
      .withMessage("Password must contain at least one special character")
      .custom((value, { req }) => {
        if (value === req.body.oldPassword) {
          throw new Error("New password must be different from old password");
        }
        return true;
      }),

    body("confirmPassword").custom((value, { req }) => {
      if (value !== req.body.newPassword) {
        throw new Error("Passwords do not match");
      }
      return true;
    }),
  ];
};

// ============================================================
// COMMON VALIDATION FUNCTIONS
// ============================================================

/**
 * Validate Request and Return Errors
 * Use this middleware after applying validation rules
 * Returns formatted error response if validation fails
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array().map((err) => ({
        field: err.param,
        message: err.msg,
        value: err.value,
        location: err.location,
      })),
    });
  }

  next();
};

/**
 * Refresh Token Validation
 * Validates: refreshToken
 */
const refreshTokenValidation = () => {
  return [
    body("refreshToken")
      .trim()
      .notEmpty()
      .withMessage("Refresh token is required")
      .isLength({ min: 50 })
      .withMessage("Invalid refresh token format"),
  ];
};

/**
 * Email Verification Validation
 * Validates: email, verificationCode
 */
const emailVerificationValidation = () => {
  return [
    body("email").trim().isEmail().withMessage("Valid email is required"),

    body("verificationCode")
      .trim()
      .notEmpty()
      .withMessage("Verification code is required")
      .isLength({ min: 4, max: 6 })
      .withMessage("Verification code must be 4-6 characters"),
  ];
};

/**
 * Password Reset Request Validation
 * Validates: email
 */
const passwordResetRequestValidation = () => {
  return [
    body("email")
      .trim()
      .isEmail()
      .withMessage("Valid email is required")
      .normalizeEmail(),
  ];
};

/**
 * Password Reset Validation
 * Validates: email, resetToken, newPassword, confirmPassword
 */
const passwordResetValidation = () => {
  return [
    body("email").trim().isEmail().withMessage("Valid email is required"),

    body("resetToken").trim().notEmpty().withMessage("Reset token is required"),

    body("newPassword")
      .isLength({ min: 8 })
      .withMessage("Password must be at least 8 characters")
      .matches(/^(?=.*[A-Za-z])(?=.*\d)/)
      .withMessage("Password must contain both letters and numbers"),

    body("confirmPassword").custom((value, { req }) => {
      if (value !== req.body.newPassword) {
        throw new Error("Passwords do not match");
      }
      return true;
    }),
  ];
};

// ============================================================
// EXPORT ALL VALIDATORS
// ============================================================

module.exports = {
  // User Validators
  userRegistrationValidation,
  userLoginValidation,
  userProfileUpdateValidation,

  // Admin Validators
  adminRegistrationValidation,
  adminLoginValidation,
  adminPasswordChangeValidation,

  // Common Validators
  handleValidationErrors,
  refreshTokenValidation,
  emailVerificationValidation,
  passwordResetRequestValidation,
  passwordResetValidation,
};
