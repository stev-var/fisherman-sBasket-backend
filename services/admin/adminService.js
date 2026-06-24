const User = require('../../models/User');
const bcrypt = require('bcryptjs');

class AdminService {
  // Admin Registration - DB Operation
  static async registerAdmin(adminData, adminSecret) {
    try {
      const { email, password, name } = adminData;

      // Verify admin secret key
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

      return admin;
    } catch (error) {
      throw error;
    }
  }

  // Admin Login - DB Operation
  static async loginAdmin(email, password) {
    try {
      const admin = await User.findOne({ where: { email, isAdmin: true } });
      if (!admin) {
        throw new Error('Invalid credentials or not an admin');
      }

      const isPasswordValid = await bcrypt.compare(password, admin.password);
      if (!isPasswordValid) {
        throw new Error('Invalid credentials or not an admin');
      }

      return admin;
    } catch (error) {
      throw error;
    }
  }

  // Get Admin Profile
  static async getAdminProfile(adminId) {
    try {
      const admin = await User.findByPk(adminId);
      if (!admin || !admin.isAdmin) {
        throw new Error('Admin not found');
      }
      return admin;
    } catch (error) {
      throw error;
    }
  }

  // Update Admin Profile
  static async updateAdminProfile(adminId, updateData) {
    try {
      const admin = await User.findByPk(adminId);
      if (!admin || !admin.isAdmin) {
        throw new Error('Admin not found');
      }

      // Only update allowed fields
      const allowedFields = ['name', 'email', 'phone'];
      const dataToUpdate = {};
      
      allowedFields.forEach(field => {
        if (updateData[field] !== undefined) {
          dataToUpdate[field] = updateData[field];
        }
      });

      await admin.update(dataToUpdate);
      return admin;
    } catch (error) {
      throw error;
    }
  }

  // Get all admins (for admin panel)
  static async getAllAdmins() {
    try {
      const admins = await User.findAll({
        where: { isAdmin: true },
        attributes: ['id', 'email', 'name', 'createdAt', 'updatedAt']
      });
      return admins;
    } catch (error) {
      throw error;
    }
  }

  // Get all users (for admin management)
  static async getAllUsers() {
    try {
      const users = await User.findAll({
        where: { isAdmin: false },
        attributes: ['id', 'email', 'name', 'createdAt', 'updatedAt']
      });
      return users;
    } catch (error) {
      throw error;
    }
  }

  // Delete user (admin operation)
  static async deleteUser(userId) {
    try {
      const user = await User.findByPk(userId);
      if (!user) {
        throw new Error('User not found');
      }

      await user.destroy();
      return { message: 'User deleted successfully', id: userId };
    } catch (error) {
      throw error;
    }
  }

  // Find admin by ID
  static async findAdminById(adminId) {
    try {
      const admin = await User.findByPk(adminId);
      if (!admin || !admin.isAdmin) {
        return null;
      }
      return admin;
    } catch (error) {
      throw error;
    }
  }

  // Find admin by email
  static async findAdminByEmail(email) {
    try {
      return await User.findOne({ where: { email, isAdmin: true } });
    } catch (error) {
      throw error;
    }
  }
}

module.exports = AdminService;
