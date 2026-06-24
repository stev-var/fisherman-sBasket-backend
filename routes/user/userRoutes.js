const express = require("express");
const router = express.Router();
const userController = require("../../controllers/user/userController");
const cartController = require("../../controllers/cartController");
const userAuthMiddleware = require("../../middleware/userAuth");
const {
  userRegistrationValidation,
  userLoginValidation,
  userProfileUpdateValidation,
  handleValidationErrors,
} = require("../../middleware/authValidators");

// ============ USER AUTHENTICATION ROUTES ============
// Public routes - no auth required

// Register with validation
router.post(
  "/auth/register",
  userRegistrationValidation(),
  handleValidationErrors,
  userController.register
);

// Login with validation
router.post(
  "/auth/login",
  userLoginValidation(),
  handleValidationErrors,
  userController.login
);

// Check whether email is already registered
router.post("/auth/check-email", userController.checkEmail);

// Logout endpoint
router.post("/auth/logout", userAuthMiddleware, userController.logout);

// ============ USER PROFILE ROUTES ============
// Protected routes - JWT required

router.get("/profile", userAuthMiddleware, userController.getProfile);

router.put(
  "/profile",
  userAuthMiddleware,
  userProfileUpdateValidation(),
  handleValidationErrors,
  userController.updateProfile
);

router.get("/sessions", userAuthMiddleware, userController.getSessions);

// ============ CART ROUTES ============
// All cart routes require JWT authentication

router.get("/cart", userAuthMiddleware, cartController.getCart);

router.post("/cart/add", userAuthMiddleware, cartController.addToCart);

router.put(
  "/cart/:cartItemId",
  userAuthMiddleware,
  cartController.updateCartItem
);

router.post("/cart/remove", userAuthMiddleware, cartController.removeFromCart);

router.delete("/cart/clear", userAuthMiddleware, cartController.clearCart);

router.get("/cart/summary", userAuthMiddleware, cartController.getCartSummary);

module.exports = router;
