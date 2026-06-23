const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');

const CartItem = sequelize.define('CartItem', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: User,
      key: 'id',
    },
    onDelete: 'CASCADE',
  },
  productId: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  quantity: {
    type: DataTypes.FLOAT,
    allowNull: false,
    defaultValue: 1.0,
  },
  cleaningOption: {
    type: DataTypes.STRING,
    allowNull: false,
  },
}, {
  timestamps: true,
  // Compound index to guarantee uniqueness of product + preparation per user
  indexes: [
    {
      unique: true,
      fields: ['userId', 'productId', 'cleaningOption'],
    }
  ]
});

// Set up associations
User.hasMany(CartItem, { foreignKey: 'userId', as: 'cartItems' });
CartItem.belongsTo(User, { foreignKey: 'userId', as: 'user' });

module.exports = CartItem;
