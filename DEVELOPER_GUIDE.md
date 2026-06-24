# Developer Guide - Fisherman's Basket Backend

## Quick Start

### Understanding the MVC Architecture

The application follows **Model-View-Controller** pattern with a dedicated **Service Layer**:

```
HTTP Request
    ↓
Routes (HTTP endpoints)
    ↓
Middleware (JWT auth, validation)
    ↓
Controller (HTTP logic only)
    ↓
Service (business logic & DB operations)
    ↓
Models (database mapping)
    ↓
Database
```

### Project Structure Overview

```
services/         ← ALL database operations happen here
├── admin/        ← Admin-related services
└── user/         ← User & cart services

controllers/      ← HTTP request/response handling
├── admin/        ← Admin endpoint handlers
└── user/         ← User endpoint handlers

routes/           ← API endpoint definitions
├── admin/        ← Admin API routes
└── user/         ← User API routes (includes cart)

models/           ← Sequelize ORM models
middleware/       ← Authentication & authorization
utils/            ← Helper functions
config/           ← Database configuration
```

---

## How to Add New Features

### Example: Adding Product Management

#### Step 1: Create the Service
Create `/services/user/productService.js`:

```javascript
const Product = require('../../models/Product');

class ProductService {
  static async getAllProducts() {
    try {
      return await Product.findAll();
    } catch (error) {
      throw error;
    }
  }

  static async getProductById(productId) {
    try {
      const product = await Product.findByPk(productId);
      if (!product) throw new Error('Product not found');
      return product;
    } catch (error) {
      throw error;
    }
  }

  static async createProduct(productData) {
    try {
      return await Product.create(productData);
    } catch (error) {
      throw error;
    }
  }
}

module.exports = ProductService;
```

#### Step 2: Create the Controller
Create `/controllers/user/productController.js`:

```javascript
const ProductService = require('../../services/user/productService');
const { sendSuccess, sendError } = require('../../utils/responseHandler');

exports.getAllProducts = async (req, res) => {
  try {
    const products = await ProductService.getAllProducts();
    sendSuccess(res, { products }, 'Products retrieved successfully');
  } catch (error) {
    sendError(res, error.message || 'Failed to fetch products', 500);
  }
};

exports.getProductById = async (req, res) => {
  try {
    const product = await ProductService.getProductById(req.params.id);
    sendSuccess(res, { product }, 'Product retrieved successfully');
  } catch (error) {
    sendError(res, error.message || 'Failed to fetch product', 404);
  }
};

exports.createProduct = async (req, res) => {
  try {
    const product = await ProductService.createProduct(req.body);
    sendSuccess(res, { product }, 'Product created successfully', 201);
  } catch (error) {
    sendError(res, error.message || 'Failed to create product', 400);
  }
};
```

#### Step 3: Add Routes
Update `/routes/user/userRoutes.js`:

```javascript
const productController = require('../../controllers/user/productController');

// Product routes
router.get('/products', productController.getAllProducts);
router.get('/products/:id', productController.getProductById);
router.post('/products', adminAuthMiddleware, productController.createProduct);
```

#### Step 4: Create Model (if not exists)
Create `/models/Product.js`:

```javascript
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Product = sequelize.define('Product', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  name: DataTypes.STRING,
  description: DataTypes.TEXT,
  price: DataTypes.FLOAT
});

module.exports = Product;
```

---

## Service Layer Best Practices

### ✅ DO

```javascript
// ✅ Handle errors in service
static async getItem(id) {
  try {
    const item = await Item.findByPk(id);
    if (!item) throw new Error('Item not found');
    return item;
  } catch (error) {
    throw error; // Let controller handle error response
  }
}

// ✅ Return clean data
static async getUser(id) {
  const user = await User.findByPk(id);
  return {
    id: user.id,
    name: user.name,
    email: user.email
    // Don't return sensitive fields like password
  };
}

// ✅ Validate input in service
static async updateItem(id, data) {
  if (!data.name) throw new Error('Name is required');
  return await Item.update(data, { where: { id } });
}
```

### ❌ DON'T

```javascript
// ❌ Don't let error propagate uncaught
static async getItem(id) {
  return await Item.findByPk(id);
}

// ❌ Don't return raw database objects
static async getUser(id) {
  return await User.findByPk(id);
}

// ❌ Don't let controller access database
exports.getUser = async (req, res) => {
  const user = await User.findByPk(req.params.id); // WRONG!
};
```

---

## Controller Best Practices

### ✅ DO

```javascript
// ✅ Extract data from request
exports.addItem = async (req, res) => {
  try {
    const { itemId, quantity } = req.body;
    const userId = req.user.id; // From JWT middleware
    
    const result = await ItemService.addItem(userId, itemId, quantity);
    sendSuccess(res, result, 'Item added', 201);
  } catch (error) {
    sendError(res, error.message || 'Failed to add item', 400);
  }
};

// ✅ Use sendSuccess and sendError
sendSuccess(res, { user }, 'User created successfully', 201);
sendError(res, 'Email already exists', 409);
```

### ❌ DON'T

```javascript
// ❌ Don't call database directly
exports.getUser = async (req, res) => {
  const user = await User.findByPk(req.params.id); // WRONG!
  res.json(user);
};

// ❌ Don't mix response formats
exports.getItem = async (req, res) => {
  const item = await ItemService.getItem(id);
  res.status(200).json({ data: item }); // Use sendSuccess!
};
```

---

## Authentication Flow

### User Authentication

1. **Register**: `POST /api/users/auth/register`
   - UserAuthService creates user with hashed password
   - Returns JWT token
   - Token contains: `{ userId, email, type: 'user' }`

2. **Login**: `POST /api/users/auth/login`
   - Validates credentials
   - Returns JWT token

3. **Protected Routes**: Any route with `userAuthMiddleware`
   - Middleware verifies JWT
   - Extracts userId and attaches to `req.user`

```javascript
// Using authenticated user
exports.getProfile = async (req, res) => {
  const userId = req.user.id; // Attached by middleware
  const user = await UserService.getUserProfile(userId);
  sendSuccess(res, { user }, 'Profile retrieved');
};
```

### Admin Authentication

Same flow, but:
- Uses `adminSecret` for registration
- Token contains: `{ adminId, email, type: 'admin' }`
- Uses `adminAuthMiddleware` for verification
- Attaches to `req.admin` instead of `req.user`

---

## Testing Endpoints

### User Registration & Cart

```bash
# 1. Register
TOKEN=$(curl -s -X POST http://localhost:5001/api/users/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@test.com","password":"test123","name":"User"}' \
  | jq -r '.data.token')

# 2. Add to cart
curl -X POST http://localhost:5001/api/users/cart/add \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"productId":"fish1","quantity":2,"cleaningOption":"gutted"}'

# 3. Get cart
curl -X GET http://localhost:5001/api/users/cart \
  -H "Authorization: Bearer $TOKEN"
```

### Admin Registration

```bash
# Register admin (requires ADMIN_REGISTER_SECRET from .env)
curl -X POST http://localhost:5001/api/admin/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email":"admin@test.com",
    "password":"admin123",
    "name":"Admin User",
    "adminSecret":"'"$ADMIN_REGISTER_SECRET"'"
  }'
```

---

## Error Handling Pattern

### Service Layer

```javascript
static async someOperation(id) {
  try {
    if (!id) throw new Error('ID is required');
    
    const item = await Item.findByPk(id);
    if (!item) throw new Error('Item not found');
    
    return item;
  } catch (error) {
    throw error; // Propagate to controller
  }
}
```

### Controller Layer

```javascript
exports.getItem = async (req, res) => {
  try {
    const item = await ItemService.someOperation(req.params.id);
    sendSuccess(res, { item }, 'Item retrieved');
  } catch (error) {
    console.error(error);
    sendError(res, error.message || 'Failed to get item', 500);
  }
};
```

### Response Format

```javascript
// Success Response
{
  "success": true,
  "message": "Item retrieved successfully",
  "data": { /* actual data */ },
  "statusCode": 200
}

// Error Response
{
  "success": false,
  "message": "Item not found",
  "statusCode": 404
}
```

---

## Common Patterns

### Creating a New Service Method

```javascript
static async updateItem(itemId, updateData) {
  try {
    // 1. Validate input
    if (!updateData.name && !updateData.description) {
      throw new Error('At least one field is required');
    }

    // 2. Check if item exists
    const item = await Item.findByPk(itemId);
    if (!item) throw new Error('Item not found');

    // 3. Update
    await item.update(updateData);

    // 4. Return updated item
    return item;
  } catch (error) {
    throw error;
  }
}
```

### Using Service in Controller

```javascript
exports.updateItem = async (req, res) => {
  try {
    // 1. Extract and validate input
    const { itemId } = req.params;
    if (!itemId) return sendError(res, 'Item ID required', 400);

    // 2. Call service
    const item = await ItemService.updateItem(itemId, req.body);

    // 3. Send response
    sendSuccess(res, { item }, 'Item updated successfully');
  } catch (error) {
    console.error(error);
    const statusCode = error.message.includes('not found') ? 404 : 400;
    sendError(res, error.message || 'Failed to update item', statusCode);
  }
};
```

---

## Debugging Tips

### 1. Check Service Methods
Services are where all DB operations happen. Debug there first.

```javascript
// Add logging
static async getItem(id) {
  try {
    console.log('Finding item:', id);
    const item = await Item.findByPk(id);
    console.log('Found:', item);
    return item;
  } catch (error) {
    console.error('Service error:', error);
    throw error;
  }
}
```

### 2. Verify Middleware
Check if JWT is being verified correctly:

```javascript
// In routes
router.get('/protected', userAuthMiddleware, (req, res) => {
  console.log('User from JWT:', req.user);
});
```

### 3. Test Services Independently
Services can be tested without controllers:

```javascript
// test.js
const UserService = require('./services/user/userService');

(async () => {
  try {
    const user = await UserService.getUserProfile(1);
    console.log('User:', user);
  } catch (error) {
    console.error('Error:', error.message);
  }
})();
```

### 4. Server Logs
Check console output when starting server:

```bash
npm run dev
# Should see: "Database synced successfully"
# Should see: "Server is running on port 5001"
```

---

## File Naming Conventions

- **Services**: `camelCaseService.js` (e.g., `userService.js`)
- **Controllers**: `camelCaseController.js` (e.g., `userController.js`)
- **Routes**: `camelCaseRoutes.js` (e.g., `userRoutes.js`)
- **Models**: `PascalCase.js` (e.g., `User.js`, `CartItem.js`)
- **Middleware**: `camelCaseMiddleware.js` or full name (e.g., `userAuth.js`)
- **Utils**: `camelCaseHelper.js` (e.g., `jwtHelper.js`)

---

## Quick Reference

### Directory Commands

```bash
# Create new service
mkdir -p services/domain
touch services/domain/domainService.js

# Create new controller
mkdir -p controllers/domain
touch controllers/domain/domainController.js

# Create new route file
mkdir -p routes/domain
touch routes/domain/domainRoutes.js

# Validate syntax
node -c file.js
```

### Common Dependencies

```javascript
// Import service in controller
const ItemService = require('../../services/domain/itemService');

// Import model in service
const Item = require('../../models/Item');

// Import middleware in route
const authMiddleware = require('../../middleware/userAuth');

// Use helper functions
const { sendSuccess, sendError } = require('../../utils/responseHandler');
```

---

## Summary

✅ Services handle all DB operations
✅ Controllers handle HTTP logic only  
✅ Routes define endpoints
✅ Middleware provides authentication
✅ Consistent error handling
✅ Standardized responses
✅ Easy to test and maintain

**New features always follow: Service → Controller → Route pattern**

