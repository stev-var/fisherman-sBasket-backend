const jwt = require("jsonwebtoken");
require("dotenv").config();

// Generate User Token
const generateUserToken = (userId, email) => {
  return jwt.sign(
    { id: userId, email, role: "user" },
    process.env.JWT_SECRET || "FISHERMANS_DEFAULT_SECRET_KEY",
    { expiresIn: "7d" }
  );
};

// Generate Admin Token
const generateAdminToken = (adminId, email) => {
  return jwt.sign(
    { id: adminId, email, role: "admin" },
    process.env.JWT_ADMIN_SECRET || "FISHERMANS_ADMIN_SECRET_KEY",
    { expiresIn: "7d" }
  );
};

// Verify User Token
const verifyUserToken = (token) => {
  try {
    return jwt.verify(
      token,
      process.env.JWT_SECRET || "FISHERMANS_DEFAULT_SECRET_KEY"
    );
  } catch (error) {
    throw new Error("Invalid or expired user token");
  }
};

// Verify Admin Token
const verifyAdminToken = (token) => {
  try {
    return jwt.verify(
      token,
      process.env.JWT_ADMIN_SECRET || "FISHERMANS_ADMIN_SECRET_KEY"
    );
  } catch (error) {
    throw new Error("Invalid or expired admin token");
  }
};

module.exports = {
  generateUserToken,
  generateAdminToken,
  verifyUserToken,
  verifyAdminToken,
};
