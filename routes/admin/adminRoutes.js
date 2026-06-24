const express = require('express');
const router = express.Router();
const adminController = require('../../controllers/admin/adminController');
const adminAuthMiddleware = require('../../middleware/adminAuth');
const {
  adminRegistrationValidation,
  adminLoginValidation,
  adminPasswordChangeValidation,
  handleValidationErrors,
} = require('../../middleware/authValidators');

// ============ ADMIN AUTHENTICATION ROUTES ============
// Public routes - no auth required

// Admin Registration with validation
router.post(
  '/auth/register',
  adminRegistrationValidation(),
  handleValidationErrors,
  adminController.registerAdmin
);

// Admin Login with validation
router.post(
  '/auth/login',
  adminLoginValidation(),
  handleValidationErrors,
  adminController.loginAdmin
);

// ============ ADMIN PROFILE ROUTES ============
// Protected routes - JWT required

router.get('/profile', adminAuthMiddleware, adminController.getAdminProfile);

router.put('/profile', adminAuthMiddleware, adminController.updateAdminProfile);

// Change Password with validation
router.post(
  '/change-password',
  adminAuthMiddleware,
  adminPasswordChangeValidation(),
  handleValidationErrors,
  adminController.changeAdminPassword
);

// ============ ADMIN MANAGEMENT ROUTES ============
// Protected routes - JWT required

router.get('/admins', adminAuthMiddleware, adminController.getAllAdmins);

router.get('/users', adminAuthMiddleware, adminController.getAllUsers);

router.delete('/users/:userId', adminAuthMiddleware, adminController.deleteUser);

module.exports = router;
