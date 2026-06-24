const { validationResult } = require("express-validator");

/**
 * Common validation middleware to check if validation errors exist
 * If errors exist, respond with 400 status and error details
 * Otherwise, proceed to next middleware/route handler
 */
const validateRequest = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array().map((err) => ({
        field: err.param,
        message: err.msg,
        value: err.value,
      })),
    });
  }

  next();
};

module.exports = validateRequest;
