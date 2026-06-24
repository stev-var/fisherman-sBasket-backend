const express = require('express');
const cors = require('cors');
require('dotenv').config();
const sequelize = require('./config/database');

// Import routes
const userRoutes = require('./routes/user/userRoutes');
const adminRoutes = require('./routes/admin/adminRoutes');

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(express.json());

// Request logging middleware (for debugging)
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Mount API Routes
// User Routes (includes authentication and cart)
app.use('/api/users', userRoutes);

// Admin Routes (includes authentication and management)
app.use('/api/admin', adminRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: "Fisherman's Basket API is running." });
});

// 404 Not Found Handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Database Sync and Server Startup
sequelize.sync({ force: false })
  .then(() => {
    console.log('Database synced successfully.');
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
      console.log(`User API: http://localhost:${PORT}/api/users`);
      console.log(`Admin API: http://localhost:${PORT}/api/admin`);
      console.log(`Health Check: http://localhost:${PORT}/health`);
      console.log(`\n📚 API Structure:`);
      console.log(`   User Authentication: POST /api/users/auth/register | login`);
      console.log(`   User Cart: GET/POST/PUT/DELETE /api/users/cart/...`);
      console.log(`   Admin Authentication: POST /api/admin/auth/register | login`);
      console.log(`   Admin Management: GET /api/admin/users | admins | DELETE /api/admin/users/:userId`);
    });
  })
  .catch((err) => {
    console.error('Unable to sync database or start server:', err);
  });
