const jwt = require("jsonwebtoken");
require("dotenv").config();

const adminAuthMiddleware = (req, res, next) => {
  const authHeader = req.headers["authorization"];

  if (!authHeader) {
    return res
      .status(401)
      .json({ message: "Access Denied: No Authorization header provided." });
  }

  const parts = authHeader.split(" ");
  if (parts.length !== 2 || parts[0] !== "Bearer") {
    return res
      .status(401)
      .json({ message: "Access Denied: Token format must be Bearer <token>." });
  }

  const token = parts[1];

  try {
    const verified = jwt.verify(
      token,
      process.env.JWT_ADMIN_SECRET || "FISHERMANS_ADMIN_SECRET_KEY"
    );

    // Verify admin role
    if (verified.role !== "admin") {
      return res
        .status(403)
        .json({ message: "Access Denied: Admin privileges required." });
    }

    req.admin = verified; // Contains { id, email, role: 'admin' }
    req.token = token;
    next();
  } catch (error) {
    return res
      .status(401)
      .json({ message: "Access Denied: Invalid or expired admin token." });
  }
};

module.exports = adminAuthMiddleware;
