const User = require('../../models/User');
const bcrypt = require('bcryptjs');

class UserService {
  // User Registration - DB Operation
  static async registerUser(userData) {
    try {
      const { email, password, name } = userData;

      // Check if user already exists
      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        throw new Error('Email already registered');
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create user
      const user = await User.create({
        email,
        password: hashedPassword,
        name
      });

      return user;
    } catch (error) {
      throw error;
    }
  }

  // User Login - DB Operation
  static async loginUser(email, password) {
    try {
      const user = await User.findOne({ where: { email } });
      if (!user) {
        throw new Error('Invalid email or password');
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        throw new Error('Invalid email or password');
      }

      return user;
    } catch (error) {
      throw error;
    }
  }

  // Get User Profile
  static async getUserProfile(userId) {
    try {
      const user = await User.findByPk(userId);
      if (!user) {
        throw new Error('User not found');
      }
      return user;
    } catch (error) {
      throw error;
    }
  }

  // Update User Profile
  static async updateUserProfile(userId, updateData) {
    try {
      const user = await User.findByPk(userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Only update allowed fields
      const allowedFields = ['name', 'email', 'phone', 'address'];
      const dataToUpdate = {};
      
      allowedFields.forEach(field => {
        if (updateData[field] !== undefined) {
          dataToUpdate[field] = updateData[field];
        }
      });

      await user.update(dataToUpdate);
      return user;
    } catch (error) {
      throw error;
    }
  }

  // Get User Sessions
  static async getUserSessions(userId) {
    try {
      const user = await User.findByPk(userId);
      if (!user) {
        throw new Error('User not found');
      }
      return {
        id: user.id,
        email: user.email,
        lastLogin: user.updatedAt,
        createdAt: user.createdAt
      };
    } catch (error) {
      throw error;
    }
  }

  // Find user by ID
  static async findUserById(userId) {
    try {
      return await User.findByPk(userId);
    } catch (error) {
      throw error;
    }
  }

  // Find user by email
  static async findUserByEmail(email) {
    try {
      return await User.findOne({ where: { email } });
    } catch (error) {
      throw error;
    }
  }
}

module.exports = UserService;
