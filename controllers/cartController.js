const CartItem = require('../models/CartItem');

// Get cart items for authenticated user
exports.getCart = async (req, res) => {
  try {
    const cartItems = await CartItem.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'ASC']],
    });
    
    return res.status(200).json(cartItems);
  } catch (error) {
    console.error('Fetch cart error:', error);
    return res.status(500).json({ message: 'Internal server error fetching cart.' });
  }
};

// Add item to cart (or increment quantity)
exports.addToCart = async (req, res) => {
  try {
    const { productId, quantity, cleaningOption } = req.body;
    const userId = req.user.id;

    if (!productId || !cleaningOption) {
      return res.status(400).json({ message: 'productId and cleaningOption are required.' });
    }

    const qty = parseFloat(quantity) || 1.0;

    // Check if item already exists in user's cart
    let cartItem = await CartItem.findOne({
      where: { userId, productId, cleaningOption }
    });

    if (cartItem) {
      // Increment quantity
      cartItem.quantity = parseFloat((cartItem.quantity + qty).toFixed(1));
      await cartItem.save();
    } else {
      // Create new item
      cartItem = await CartItem.create({
        userId,
        productId,
        quantity: qty,
        cleaningOption,
      });
    }

    // Fetch updated cart to return
    const updatedCart = await CartItem.findAll({ where: { userId } });
    return res.status(200).json({
      message: 'Item added to cart successfully.',
      cart: updatedCart,
    });
  } catch (error) {
    console.error('Add to cart error:', error);
    return res.status(500).json({ message: 'Internal server error adding to cart.' });
  }
};

// Remove/Decrement item from cart
exports.removeFromCart = async (req, res) => {
  try {
    const { productId, cleaningOption, amount } = req.body;
    const userId = req.user.id;

    if (!productId || !cleaningOption) {
      return res.status(400).json({ message: 'productId and cleaningOption are required.' });
    }

    // Find the item
    const cartItem = await CartItem.findOne({
      where: { userId, productId, cleaningOption }
    });

    if (!cartItem) {
      return res.status(404).json({ message: 'Item not found in your cart.' });
    }

    if (amount) {
      const decAmount = parseFloat(amount);
      cartItem.quantity = parseFloat((cartItem.quantity - decAmount).toFixed(1));
      
      if (cartItem.quantity <= 0) {
        await cartItem.destroy();
      } else {
        await cartItem.save();
      }
    } else {
      // Completely remove if no amount specified
      await cartItem.destroy();
    }

    // Fetch updated cart to return
    const updatedCart = await CartItem.findAll({ where: { userId } });
    return res.status(200).json({
      message: 'Cart updated successfully.',
      cart: updatedCart,
    });
  } catch (error) {
    console.error('Remove from cart error:', error);
    return res.status(500).json({ message: 'Internal server error updating cart.' });
  }
};

// Clear entire cart
exports.clearCart = async (req, res) => {
  try {
    const userId = req.user.id;

    await CartItem.destroy({
      where: { userId }
    });

    return res.status(200).json({
      message: 'All items removed from cart.',
      cart: [],
    });
  } catch (error) {
    console.error('Clear cart error:', error);
    return res.status(500).json({ message: 'Internal server error clearing cart.' });
  }
};
