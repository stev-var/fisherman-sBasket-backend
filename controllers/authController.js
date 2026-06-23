const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const UserSession = require('../models/UserSession');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET || 'FISHERMANS_DEFAULT_SECRET_KEY';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '30d';

// Register standard endpoint
exports.register = async (req, res) => {
  try {
    const { name, email, phone, password, deviceBrand, deviceModel, deviceOs } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({ message: 'Full name, email, phone, and password are required.' });
    }

    // Check email uniqueness
    const existingUser = await User.findOne({ where: { email: email.toLowerCase().trim() } });
    if (existingUser) {
      return res.status(400).json({ message: 'An account with this email already exists.' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const user = await User.create({
      name,
      email: email.toLowerCase().trim(),
      phone,
      password: hashedPassword,
    });

    // Capture device details & log session
    const ipAddress = req.ip || req.connection.remoteAddress;
    const userAgent = req.headers['user-agent'];

    await UserSession.create({
      userId: user.id,
      ipAddress,
      userAgent,
      deviceBrand: deviceBrand || req.headers['x-device-brand'] || 'Unknown',
      deviceModel: deviceModel || req.headers['x-device-model'] || 'Unknown',
      deviceOs: deviceOs || req.headers['x-device-os'] || 'Unknown',
    });

    // Generate JWT token
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN,
    });

    return res.status(201).json({
      message: 'User registered successfully.',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
      },
    });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({ message: 'Internal server error during registration.' });
  }
};

// Login endpoint
exports.login = async (req, res) => {
  try {
    const { email, password, deviceBrand, deviceModel, deviceOs } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    // Find user
    const user = await User.findOne({ where: { email: email.toLowerCase().trim() } });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    // Compare passwords
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    // Capture device details & log session
    const ipAddress = req.ip || req.connection.remoteAddress;
    const userAgent = req.headers['user-agent'];

    await UserSession.create({
      userId: user.id,
      ipAddress,
      userAgent,
      deviceBrand: deviceBrand || req.headers['x-device-brand'] || 'Unknown',
      deviceModel: deviceModel || req.headers['x-device-model'] || 'Unknown',
      deviceOs: deviceOs || req.headers['x-device-os'] || 'Unknown',
    });

    // Generate JWT token
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN,
    });

    return res.status(200).json({
      message: 'Login successful.',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        deliveryArea: user.deliveryArea,
        deliverySubArea: user.deliverySubArea,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ message: 'Internal server error during login.' });
  }
};

// Get User Profile
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] }
    });

    if (!user) {
      return res.status(404).json({ message: 'User profile not found.' });
    }

    return res.status(200).json(user);
  } catch (error) {
    console.error('Get profile error:', error);
    return res.status(500).json({ message: 'Internal server error fetching profile.' });
  }
};

// Update User Profile/Address
exports.updateProfile = async (req, res) => {
  try {
    const { name, phone, address, deliveryArea, deliverySubArea } = req.body;
    const user = await User.findByPk(req.user.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    // Update fields
    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (address !== undefined) user.address = address;
    if (deliveryArea !== undefined) user.deliveryArea = deliveryArea;
    if (deliverySubArea !== undefined) user.deliverySubArea = deliverySubArea;

    await user.save();

    return res.status(200).json({
      message: 'Profile updated successfully.',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        deliveryArea: user.deliveryArea,
        deliverySubArea: user.deliverySubArea,
      }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    return res.status(500).json({ message: 'Internal server error updating profile.' });
  }
};

// Get login sessions history
exports.getSessions = async (req, res) => {
  try {
    const sessions = await UserSession.findAll({
      where: { userId: req.user.id },
      order: [['loginAt', 'DESC']],
      limit: 20, // Limit to recent 20 logins
    });

    return res.status(200).json(sessions);
  } catch (error) {
    console.error('Sessions list error:', error);
    return res.status(500).json({ message: 'Internal server error fetching session history.' });
  }
};
