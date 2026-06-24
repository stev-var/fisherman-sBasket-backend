const User = require("../../models/User");
const bcrypt = require("bcryptjs");
const { generateUserToken } = require("../../utils/jwtHelper");

class UserAuthService {
  // Register new user
  static async register(userData) {
    try {
      const { email, password, name, phone } = userData;

      // Validate input
      if (!email || !password || !name) {
        throw new Error("Email, password, and name are required");
      }

      // Check if user already exists
      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        throw new Error("Email already registered");
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create user
      const user = await User.create({
        email,
        password: hashedPassword,
        name,
        phone: userData.phone || null,
        isAdmin: false,
      });

      // Generate JWT token
      const token = generateUserToken(user.id, user.email);

      return {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          phone: user.phone,
          isAdmin: false,
        },
        token,
      };
    } catch (error) {
      throw error;
    }
  }

  // Login user
  static async login(email, password) {
    try {
      if (!email || !password) {
        throw new Error("Email and password are required");
      }

      // Find user
      const user = await User.findOne({ where: { email, isAdmin: false } });
      if (!user) {
        throw new Error("Invalid email or password");
      }

      // Validate password
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        throw new Error("Invalid email or password");
      }

      // Generate token
      const token = generateUserToken(user.id, user.email);

      return {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          phone: user.phone,
          isAdmin: false,
        },
        token,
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

  // Validate user exists
  static async validateUserExists(userId) {
    try {
      const user = await User.findByPk(userId);
      return user ? true : false;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = UserAuthService;
