const UserAuthService = require("../../services/user/userAuthService");
const UserService = require("../../services/user/userService");
const { sendSuccess, sendError } = require("../../utils/responseHandler");

// User Registration
exports.register = async (req, res) => {
  try {
    const { email, password, name, phone } = req.body;

    if (!email || !password || !name) {
      return sendError(res, "Email, password, and name are required", 400);
    }

    const result = await UserAuthService.register({
      email,
      password,
      name,
      phone,
    });
    sendSuccess(res, result, "User registered successfully", 201);
  } catch (error) {
    console.error(error);
    sendError(res, error.message || "Registration failed", 400, error);
  }
};

// User Login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return sendError(res, "Email and password are required", 400);
    }

    const result = await UserAuthService.login(email, password);
    sendSuccess(res, result, "User login successful", 200);
  } catch (error) {
    console.error(error);
    sendError(res, error.message || "Login failed", 401, error);
  }
};

// Email availability check
exports.checkEmail = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return sendError(res, "Email is required", 400);
    }

    const user = await UserService.findUserByEmail(email.trim().toLowerCase());
    sendSuccess(res, { exists: !!user }, "Email check completed", 200);
  } catch (error) {
    console.error(error);
    sendError(res, error.message || "Email check failed", 400, error);
  }
};

// Get User Profile
exports.getProfile = async (req, res) => {
  try {
    const user = await UserService.getUserProfile(req.user.id);
    sendSuccess(
      res,
      { user: { id: user.id, email: user.email, name: user.name } },
      "User profile retrieved successfully",
      200
    );
  } catch (error) {
    console.error(error);
    sendError(
      res,
      error.message || "Failed to retrieve user profile",
      404,
      error
    );
  }
};

// Update User Profile
exports.updateProfile = async (req, res) => {
  try {
    const user = await UserService.updateUserProfile(req.user.id, req.body);
    sendSuccess(
      res,
      { user: { id: user.id, email: user.email, name: user.name } },
      "User profile updated successfully",
      200
    );
  } catch (error) {
    console.error(error);
    sendError(
      res,
      error.message || "Failed to update user profile",
      400,
      error
    );
  }
};

// Get User Sessions
exports.getSessions = async (req, res) => {
  try {
    const sessions = await UserService.getUserSessions(req.user.id);
    sendSuccess(res, { sessions }, "User sessions retrieved successfully", 200);
  } catch (error) {
    console.error(error);
    sendError(
      res,
      error.message || "Failed to retrieve user sessions",
      404,
      error
    );
  }
};
// Logout user
exports.logout = async (req, res) => {
  try {
    return sendSuccess(res, null, "User logged out successfully", 200);
  } catch (error) {
    console.error(error);
    return sendError(res, "Logout failed", 500, error);
  }
};
