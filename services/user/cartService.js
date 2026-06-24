const CartItem = require('../../models/CartItem');
const User = require('../../models/User');

class CartService {
  // Get all cart items for a user
  static async getCart(userId) {
    try {
      const cartItems = await CartItem.findAll({
        where: { userId },
        attributes: ['id', 'productId', 'quantity', 'cleaningOption', 'createdAt', 'updatedAt']
      });

      return {
        userId,
        items: cartItems,
        itemCount: cartItems.length,
        totalItems: cartItems.reduce((sum, item) => sum + item.quantity, 0)
      };
    } catch (error) {
      throw error;
    }
  }

  // Add item to cart
  static async addToCart(userId, cartData) {
    try {
      const { productId, quantity, cleaningOption } = cartData;

      // Validate user exists
      const user = await User.findByPk(userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Check if item already exists
      let cartItem = await CartItem.findOne({
        where: { userId, productId, cleaningOption }
      });

      if (cartItem) {
        // Update quantity if item exists
        cartItem.quantity += quantity;
        await cartItem.save();
      } else {
        // Create new cart item
        cartItem = await CartItem.create({
          userId,
          productId,
          quantity,
          cleaningOption
        });
      }

      return cartItem;
    } catch (error) {
      throw error;
    }
  }

  // Remove item from cart
  static async removeFromCart(userId, cartItemId) {
    try {
      const cartItem = await CartItem.findOne({
        where: { id: cartItemId, userId }
      });

      if (!cartItem) {
        throw new Error('Cart item not found');
      }

      await cartItem.destroy();
      return { message: 'Item removed from cart', id: cartItemId };
    } catch (error) {
      throw error;
    }
  }

  // Update cart item quantity
  static async updateCartItemQuantity(userId, cartItemId, quantity) {
    try {
      const cartItem = await CartItem.findOne({
        where: { id: cartItemId, userId }
      });

      if (!cartItem) {
        throw new Error('Cart item not found');
      }

      if (quantity <= 0) {
        await cartItem.destroy();
        return { message: 'Item removed from cart', id: cartItemId };
      }

      cartItem.quantity = quantity;
      await cartItem.save();
      return cartItem;
    } catch (error) {
      throw error;
    }
  }

  // Clear entire cart
  static async clearCart(userId) {
    try {
      const deletedCount = await CartItem.destroy({
        where: { userId }
      });

      return {
        message: 'Cart cleared successfully',
        itemsRemoved: deletedCount
      };
    } catch (error) {
      throw error;
    }
  }

  // Get cart item by ID
  static async getCartItem(userId, cartItemId) {
    try {
      const cartItem = await CartItem.findOne({
        where: { id: cartItemId, userId }
      });

      if (!cartItem) {
        throw new Error('Cart item not found');
      }

      return cartItem;
    } catch (error) {
      throw error;
    }
  }

  // Get cart summary
  static async getCartSummary(userId) {
    try {
      const cartItems = await CartItem.findAll({
        where: { userId }
      });

      const summary = {
        userId,
        totalItems: cartItems.length,
        totalQuantity: cartItems.reduce((sum, item) => sum + item.quantity, 0),
        lastUpdated: new Date()
      };

      return summary;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = CartService;
