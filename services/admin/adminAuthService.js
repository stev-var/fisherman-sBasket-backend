const User = require('../../models/User');
const bcrypt = require('bcryptjs');
const { generateAdminToken } = require('../../utils/jwtHelper');

class AdminAuthService {
  // Register new admin (requires admin secret)
  static async register(adminData, adminSecret) {
    try {
      const { email, password, name } = adminData;

      // Validate input
      if (!email || !password || !name) {
        throw new Error('Email, password, and name are required');
      }

      // Verify admin secret
      if (adminSecret !== process.env.ADMIN_REGISTER_SECRET) {
        throw new Error('Unauthorized: Invalid admin secret');
      }

      // Check if admin already exists
      const existingAdmin = await User.findOne({ where: { email } });
      if (existingAdmin) {
        throw new Error('Email already registered');
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create admin
      const admin = await User.create({
        email,
        password: hashedPassword,
        name,
        isAdmin: true
      });

      // Generate JWT token
      const token = generateAdminToken(admin.id, admin.email);

      return {
        admin: {
          id: admin.id,
          email: admin.email,
          name: admin.name,
          isAdmin: true
        },
        token
      };
    } catch (error) {
      throw error;
    }
  }

  // Login admin
  static async login(email, password) {
    try {
      if (!email || !password) {
        throw new Error('Email and password are required');
      }

      // Find admin
      const admin = await User.findOne({ where: { email, isAdmin: true } });
      if (!admin) {
        throw new Error('Invalid credentials or not an admin');
      }

      // Validate password
      const isPasswordValid = await bcrypt.compare(password, admin.password);
      if (!isPasswordValid) {
        throw new Error('Invalid credentials or not an admin');
      }

      // Generate token
      const token = generateAdminToken(admin.id, admin.email);

      return {
        admin: {
          id: admin.id,
          email: admin.email,
          name: admin.name,
          isAdmin: true
        },
        token
      };
    } catch (error) {
      throw error;
    }
  }

  // Verify password
  static async verifyPassword(plainPassword, hashedPassword) {
    try {
      return await bcrypt.compare(plainPassword, hashedPassword);
    } catch (error) {
      throw error;
    }
  }

  // Hash password
  static async hashPassword(password) {
    try {
      return await bcrypt.hash(password, 10);
    } catch (error) {
      throw error;
    }
  }

  // Validate admin exists
  static async validateAdminExists(adminId) {
    try {
      const admin = await User.findByPk(adminId);
      return admin && admin.isAdmin ? true : false;
    } catch (error) {
      throw error;
    }
  }

  // Validate admin secret
  static async validateAdminSecret(secret) {
    try {
      return secret === process.env.ADMIN_REGISTER_SECRET;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = AdminAuthService;
