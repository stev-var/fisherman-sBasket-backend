const CartService = require('../services/user/cartService');
const { sendSuccess, sendError } = require('../utils/responseHandler');

// Get cart items for authenticated user
exports.getCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const cart = await CartService.getCart(userId);
    
    sendSuccess(res, cart, 'Cart retrieved successfully');
  } catch (error) {
    console.error('Fetch cart error:', error);
    sendError(res, 'Failed to fetch cart', 500, error);
  }
};

// Add item to cart (or increment quantity)
exports.addToCart = async (req, res) => {
  try {
    const { productId, quantity, cleaningOption } = req.body;
    const userId = req.user.id;

    if (!productId || !cleaningOption) {
      return sendError(res, 'productId and cleaningOption are required', 400);
    }

    const qty = parseFloat(quantity) || 1.0;

    const cartItem = await CartService.addToCart(userId, {
      productId,
      quantity: qty,
      cleaningOption
    });

    const updatedCart = await CartService.getCart(userId);
    sendSuccess(res, { cartItem, cart: updatedCart }, 'Item added to cart successfully', 200);
  } catch (error) {
    console.error('Add to cart error:', error);
    sendError(res, error.message || 'Failed to add item to cart', 500, error);
  }
};

// Update cart item quantity
exports.updateCartItem = async (req, res) => {
  try {
    const { cartItemId } = req.params;
    const { quantity } = req.body;
    const userId = req.user.id;

    if (!quantity || quantity < 0) {
      return sendError(res, 'Valid quantity is required', 400);
    }

    const cartItem = await CartService.updateCartItemQuantity(userId, cartItemId, quantity);
    const updatedCart = await CartService.getCart(userId);

    sendSuccess(res, { cartItem, cart: updatedCart }, 'Cart item updated successfully', 200);
  } catch (error) {
    console.error('Update cart item error:', error);
    sendError(res, error.message || 'Failed to update cart item', 500, error);
  }
};

// Remove/Decrement item from cart
exports.removeFromCart = async (req, res) => {
  try {
    const { productId, cleaningOption, amount } = req.body;
    const userId = req.user.id;

    if (!productId || !cleaningOption) {
      return sendError(res, 'productId and cleaningOption are required', 400);
    }

    const cartItem = await CartService.getCart(userId);
    const itemToRemove = cartItem.items.find(item => 
      item.productId === productId && item.cleaningOption === cleaningOption
    );

    if (!itemToRemove) {
      return sendError(res, 'Item not found in your cart', 404);
    }

    if (amount) {
      const decAmount = parseFloat(amount);
      const newQuantity = itemToRemove.quantity - decAmount;
      await CartService.updateCartItemQuantity(userId, itemToRemove.id, newQuantity);
    } else {
      await CartService.removeFromCart(userId, itemToRemove.id);
    }

    const updatedCart = await CartService.getCart(userId);
    sendSuccess(res, updatedCart, 'Cart updated successfully', 200);
  } catch (error) {
    console.error('Remove from cart error:', error);
    sendError(res, error.message || 'Failed to update cart', 500, error);
  }
};

// Clear entire cart
exports.clearCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const result = await CartService.clearCart(userId);

    sendSuccess(res, { ...result, cart: [] }, result.message, 200);
  } catch (error) {
    console.error('Clear cart error:', error);
    sendError(res, error.message || 'Failed to clear cart', 500, error);
  }
};

// Get cart summary
exports.getCartSummary = async (req, res) => {
  try {
    const userId = req.user.id;
    const summary = await CartService.getCartSummary(userId);

    sendSuccess(res, summary, 'Cart summary retrieved successfully', 200);
  } catch (error) {
    console.error('Get cart summary error:', error);
    sendError(res, error.message || 'Failed to get cart summary', 500, error);
  }
};
