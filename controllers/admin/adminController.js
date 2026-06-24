const AdminAuthService = require('../../services/admin/adminAuthService');
const AdminService = require('../../services/admin/adminService');
const { sendSuccess, sendError } = require('../../utils/responseHandler');

// Admin Registration (restricted - requires admin secret)
exports.registerAdmin = async (req, res) => {
  try {
    const { email, password, name, adminSecret } = req.body;

    if (!email || !password || !name) {
      return sendError(res, 'Email, password, and name are required', 400);
    }

    const result = await AdminAuthService.register({ email, password, name }, adminSecret);
    sendSuccess(res, result, 'Admin registered successfully', 201);
  } catch (error) {
    console.error(error);
    const statusCode = error.message.includes('Unauthorized') ? 403 : 400;
    sendError(res, error.message || 'Admin registration failed', statusCode, error);
  }
};

// Admin Login
exports.loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return sendError(res, 'Email and password are required', 400);
    }

    const result = await AdminAuthService.login(email, password);
    sendSuccess(res, result, 'Admin login successful', 200);
  } catch (error) {
    console.error(error);
    sendError(res, error.message || 'Admin login failed', 401, error);
  }
};

// Get Admin Profile
exports.getAdminProfile = async (req, res) => {
  try {
    const admin = await AdminService.getAdminProfile(req.admin.id);
    sendSuccess(res, { admin: { id: admin.id, email: admin.email, name: admin.name } }, 'Admin profile retrieved successfully', 200);
  } catch (error) {
    console.error(error);
    sendError(res, error.message || 'Failed to retrieve admin profile', 404, error);
  }
};

// Update Admin Profile
exports.updateAdminProfile = async (req, res) => {
  try {
    const admin = await AdminService.updateAdminProfile(req.admin.id, req.body);
    sendSuccess(res, { admin: { id: admin.id, email: admin.email, name: admin.name } }, 'Admin profile updated successfully', 200);
  } catch (error) {
    console.error(error);
    sendError(res, error.message || 'Failed to update admin profile', 400, error);
  }
};

// Get all admins
exports.getAllAdmins = async (req, res) => {
  try {
    const admins = await AdminService.getAllAdmins();
    sendSuccess(res, { admins }, 'All admins retrieved successfully', 200);
  } catch (error) {
    console.error(error);
    sendError(res, error.message || 'Failed to retrieve admins', 500, error);
  }
};

// Get all users (for admin management)
exports.getAllUsers = async (req, res) => {
  try {
    const users = await AdminService.getAllUsers();
    sendSuccess(res, { users }, 'All users retrieved successfully', 200);
  } catch (error) {
    console.error(error);
    sendError(res, error.message || 'Failed to retrieve users', 500, error);
  }
};

// Change Admin Password
exports.changeAdminPassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      return sendError(res, 'Old password and new password are required', 400);
    }

    const admin = await AdminService.findAdminById(req.admin.id);
    if (!admin) {
      return sendError(res, 'Admin not found', 404);
    }

    const isPasswordValid = await AdminAuthService.verifyPassword(oldPassword, admin.password);
    if (!isPasswordValid) {
      return sendError(res, 'Old password is incorrect', 401);
    }

    admin.password = await AdminAuthService.hashPassword(newPassword);
    await admin.save();

    sendSuccess(res, { admin: { id: admin.id, email: admin.email, name: admin.name } }, 'Admin password updated successfully', 200);
  } catch (error) {
    console.error(error);
    sendError(res, error.message || 'Failed to change admin password', 500, error);
  }
};

// Delete user
exports.deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return sendError(res, 'userId is required', 400);
    }

    const result = await AdminService.deleteUser(userId);
    sendSuccess(res, result, 'User deleted successfully', 200);
  } catch (error) {
    console.error(error);
    sendError(res, error.message || 'Failed to delete user', 404, error);
  }
};
